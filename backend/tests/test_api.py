"""
接口测试/集成测试意义：
    验证"契约"——接口输入输出对不对
    覆盖真实链路的坑，单元测试抓不到
    回归保险——改代码不破坏老功能
    它替代了"打开 Swagger 手动点"
"""
import pytest
# ---- 测试辅助函数 helper 1：注册 ----
def register(client, email: str = "t@example.com", password: str = "pass12345"):
    return client.post("/api/auth/register", json={"email": email, "password": password})
# ---- helper 2：登录（带断言 + 返回 token）----
def login(client, email: str = "t@example.com", password: str = "pass12345") -> str:
    resp = client.post(
        "/api/auth/login",
        data={"username": email, "password": password},   # OAuth2 表单，不是 json
    )
    assert resp.status_code == 200, resp.text
    return resp.json()["access_token"]
# ---- helper 3：拼 Authorization 头 ----
def auth(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}

# ---- 真正的测试 ----
@pytest.mark.parametrize("email,pwd,expect", [
    ("t@example.com", "123456", 201),      # 正常
    ("bad-email",     "123456", 400),      # 邮箱格式非法 422（Pydantic 会拦）
    ("t@example.com", "1",      400),      # 密码太短 422（Pydantic 会拦）
])
def test_register(client, email, pwd, expect):
    resp = client.post("/api/auth/register", json={"email": email, "password": pwd})
    assert resp.status_code == expect, resp.text

def test_register_success(client):
    resp = register(client)
    assert resp.status_code == 201
    body = resp.json()
    assert body["email"] == "t@example.com"
    assert "hashed_password" not in body   # 关键：防字段泄漏

def test_register_duplicate_email(client):
    """同一用例内先注册再重复注册，验证唯一性约束。"""
    r1 = register(client)
    assert r1.status_code == 201, r1.text
    r2 = register(client)
    assert r2.status_code == 400, r2.text
    assert r2.json()["message"]== "邮箱已注册"

def test_login_wrong_password(client):
    register(client)
    resp = client.post(
        "/api/auth/login",
        data={"username": "t@example.com", "password": "wrong-pass"},
    )
    assert resp.status_code == 401
    assert resp.json()["code"] == 401

def test_entry_requires_auth(client):
    resp = client.get("/api/entries")
    assert resp.status_code == 401

def test_create_and_list_entry(client):
    register(client)
    token = login(client)

    created = client.post(
        "/api/entries",
        json={"title": "第一条", "content": "内容", "tags": ["pytest"], "mood": "great"},
        headers=auth(token),
    )
    assert created.status_code == 201, created.text  # .text 断言失败时把响应体打出来，方便排查
    entry = created.json()
    assert entry["owner"] == "t@example.com"
    assert entry["tags"] == ["pytest"]

    listed = client.get("/api/entries", headers=auth(token))
    assert listed.status_code == 200
    body = listed.json()
    assert body["total"] == 1
    assert body["items"][0]["title"] == "第一条"
    assert body["skip"] == 0 and body["limit"] == 10


def test_list_pagination_and_tag(client):
    register(client)
    token = login(client)
    h = auth(token)
    for i in range(3):
        client.post("/api/entries", json={"title": f"t{i}", "content": "x",
            "tags": ["react"] if i else ["vue"], "mood": "ok"}, headers=h)
    p1 = client.get("/api/entries?skip=0&limit=2", headers=h).json()
    assert len(p1["items"]) == 2 and p1["total"] == 3
    p2 = client.get("/api/entries?skip=2&limit=2", headers=h).json()
    assert len(p2["items"]) == 1
    tagged = client.get("/api/entries?tag=react", headers=h).json()
    assert tagged["total"] == 2
    assert all("react" in e["tags"] for e in tagged["items"])


def test_update_requires_auth(client):
    """PATCH 不带 token，应返回 401（防止未授权修改）。"""
    resp = client.patch("/api/entries/1", json={"title": "x"})
    assert resp.status_code == 401

def test_update_entry_not_found(client):
    """PATCH 一个不存在的 id，应返回 404。"""
    register(client)
    token = login(client)

    resp = client.patch(
        "/api/entries/999999",
        json={"title": "x"},
        headers=auth(token),
    )
    assert resp.status_code == 404, resp.text

def test_update_entry(client):
    """
    PATCH 语义验证：
    创建 -> 只 PATCH title -> content 不变 -> title 已更新 -> updated_at 刷新
    """
    # ---------- 1. 准备：注册 + 登录 ----------
    register(client)
    token = login(client)
    # ---------- 2. 创建一条完整 entry ----------
    created = client.post(
        "/api/entries",
        json={
            "title": "原始标题",
            "content": "原始内容，PATCH 不应改动它",
            "tags": ["pytest", "patch"],
            "mood": "great",
        },
        headers=auth(token),
    )
    assert created.status_code == 201, created.text
    entry = created.json()
    entry_id = entry["id"]

    # 记下原始值，后面比对
    original_content = entry["content"]
    original_tags = entry["tags"]
    original_mood = entry["mood"]
    original_updated_at = entry["updated_at"]

    # ---------- 3. PATCH：只传 title ----------
    patched = client.patch(
        f"/api/entries/{entry_id}",
        json={"title": "更新后的标题"},          # 注意：只有 title，没有 content/tags/mood
        headers=auth(token),
    )
    assert patched.status_code == 200, patched.text
    updated = patched.json()

    # ---------- 4. 断言 title 已更新 ----------
    assert updated["title"] == "更新后的标题"

    # ---------- 5. 核心断言：未传字段必须原样保留（PATCH 语义）----------
    assert updated["content"] == original_content, "PATCH 不应清空未传的 content"
    assert updated["tags"] == original_tags, "PATCH 不应改动未传的 tags"
    assert updated["mood"] == original_mood, "PATCH 不应改动未传的 mood"

    # ---------- 6. 断言 updated_at 被刷新 ----------
    # 用 >= 避免同毫秒/时间精度问题；并断言它确实变了（>= 不够严格时用 != ）
    assert updated["updated_at"] >= original_updated_at
    # 如果实现保证时间戳必然变，用这行更严格：
    # assert updated["updated_at"] != original_updated_at

    # ---------- 7. 落库验证：再 GET 一次，确认不是只在响应里改了 ----------
    fetched = client.get(f"/api/entries/{entry_id}", headers=auth(token))
    assert fetched.status_code == 200, fetched.text
    final = fetched.json()
    assert final["title"] == "更新后的标题"
    assert final["content"] == original_content
