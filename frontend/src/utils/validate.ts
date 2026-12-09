export interface LoginForm {
  username: string
  password: string
}

export type FormErrors = Partial<Record<keyof LoginForm, string>>

export function validateLogin(f: LoginForm): FormErrors {
  const errs: FormErrors = {}
  if (!f.username.trim()) errs.username = '用户名必填'
  else if (f.username.trim().length < 3) errs.username = '用户名至少 3 个字符'
  if (!f.password.trim()) errs.password = '密码必填'
  else if (f.password.trim().length < 6) errs.password = '密码至少 6 位'
  return errs
}