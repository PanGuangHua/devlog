"""entries 路由：/api/entries 下的 CRUD 接口。
职责边界：
- HTTP 适配：参数解析、状态码、鉴权依赖
- 薄业务校验：归属校验、存在性校验
- 数据访问：直接使用 Session（业务简单，暂不抽 service/repository）
"""
from fastapi import APIRouter, Depends, HTTPException, status, Query, Response

from sqlalchemy import String, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from ..deps import get_current_user, get_db
from ..models import Entry, User
from ..schemas import EntryCreate, EntryOut, EntryUpdate, PageOut

router = APIRouter(prefix="/api/entries", tags=["entries"])
def to_out(entry: Entry, owner_email: str | None = None) -> EntryOut:
    """ ORM 对象 → 对外模型。owner 取邮箱，绝不暴露 hashed_password。
        注意：async 下不能靠 lazy load 拿 entry.owner，必须外部传入或预加载:同一份 conditions 既算 total 又查 items
    """
    return EntryOut(
        id=entry.id,
        title=entry.title,
        content=entry.content,
        tags=entry.tags,
        mood=entry.mood,
        created_at=entry.created_at,
        updated_at=entry.updated_at,
        owner=owner_email or entry.owner.email,
    )

@router.post("", response_model=EntryOut, status_code=status.HTTP_201_CREATED)
async def create_entry(
        payload: EntryCreate,
        db: AsyncSession = Depends(get_db),  
        user: User = Depends(get_current_user)
) -> EntryOut:
    entry = Entry(**payload.model_dump(mode="json"), owner_id=user.id)
    db.add(entry)
    await db.commit()
    await db.refresh(entry)  # 重新从库里加载该对象最新值(自增 id / created_at)
    return to_out(entry, owner_email=user.email)     # 显式传，避免 lazy load

@router.get("", response_model=PageOut[EntryOut])
async def list_entries(
    response: Response,
    skip: int = Query(default=0, ge=0),
    limit: int = Query(default=10, ge=1, le=100),
    tag: str | None = Query(default=None),
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
) -> PageOut[EntryOut]:
    conditions = [Entry.owner_id == user.id]
    if tag:
        # tags 是 JSON 列（SQLite 存文本）；用 %"tag"% 匹配完整标签，避免 tag=go 误命中 golang
        conditions.append(Entry.tags.cast(String).like(f'%"{tag}"%'))
    total = (await db.execute(
        select(func.count()).select_from(Entry).where(*conditions)
    )).scalar_one()
    stmt = (
        select(Entry)
        .where(*conditions)
        .options(selectinload(Entry.owner))  # 预加载，避免 MissingGreenlet
        .order_by(Entry.id.desc())
        .offset(skip)
        .limit(limit)
    )
    rows = (await db.execute(stmt)).scalars().all()
    # 同时给按 header 分页的调用方留一份 total（REST 惯例）
    response.headers["X-Total-Count"] = str(total)
    return PageOut[EntryOut](items=[to_out(e) for e in rows], total=total, skip=skip, limit=limit)

@router.get("/tags", response_model=list[str])
async def list_tags(
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
) -> list[str]:
    """返回当前用户的全量标签（去重 + 排序）。"""
    result = await db.execute(
        select(Entry.tags).where(Entry.owner_id == user.id)
    )
    # 每行是一个 JSON 数组，如 ["react", "git"]，摊平后去重
    all_tags: set[str] = set()
    for row_tags in result.scalars():
        if row_tags:
            all_tags.update(row_tags)
    return sorted(all_tags)

@router.get("/{entry_id}", response_model=EntryOut)
async def get_entry(
    entry_id: int, 
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
) -> EntryOut:
    """按 id 查一条；不存在返回 404。"""
    stmt = (
        select(Entry)
        .where(Entry.id == entry_id, Entry.owner_id == user.id)
        .options(selectinload(Entry.owner))
    )
    entry = (await db.execute(stmt)).scalar_one_or_none()
    if entry is None:
        raise HTTPException(status_code=404, detail=f"Entry {entry_id} not found")
    return to_out(entry)

@router.patch("/{entry_id}", response_model=EntryOut)
async def update_entry(
    entry_id: int, 
    payload: EntryUpdate, 
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
) -> EntryOut:
    """局部更新一条日报；只改传了的字段，不存在返回 404。"""
    entry = await db.get(Entry, entry_id)
    if entry is None or entry.owner_id != user.id:
        raise HTTPException(status_code=404, detail=f"Entry {entry_id} not found")
    changes = payload.model_dump(exclude_unset=True, mode="json") # 只保留真实修改的字段
    for key, value in changes.items():
        setattr(entry, key, value)
    await db.commit()
    await db.refresh(entry)
    return to_out(entry, owner_email=user.email)

@router.delete("/{entry_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_entry(
    entry_id: int, 
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user)
) -> None:
    entry = await db.get(Entry, entry_id)    
    if entry is None or entry.owner_id != user.id:
        raise HTTPException(status_code=404, detail=f"Entry {entry_id} not found")
    await db.delete(entry)
    await db.commit()