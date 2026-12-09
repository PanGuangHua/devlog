import { test, expect } from '@playwright/test'

test('未登录访问 /entries 会跳到登录页', async ({ page }) => {
  await page.goto('/entries')
  await expect(page).toHaveURL(/\/login/)
  await expect(page.getByRole('heading', { name: '登录控制台' })).toBeVisible()
})

test('登录页能渲染表单，空提交显示两条校验错误', async ({ page }) => {
  await page.goto('/login')
  await page.getByRole('button', { name: '登录' }).click()
  await expect(page.getByText('用户名必填')).toBeVisible()
  await expect(page.getByText('密码必填')).toBeVisible()
})