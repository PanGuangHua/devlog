import { describe, it, expect } from 'vitest'
import { validateLogin } from './validate'

describe('validateLogin', () => {
  it('空表单返回两个必填错误', () => {
    expect(validateLogin({ username: '', password: '' })).toEqual({
      username: '用户名必填',
      password: '密码必填',
    })
  })

  it('用户名少于 3 字符、密码少于 6 位时分别报错', () => {
    expect(validateLogin({ username: 'ab', password: '123' })).toEqual({
      username: '用户名至少 3 个字符',
      password: '密码至少 6 位',
    })
  })

  it('合法输入返回空对象', () => {
    expect(validateLogin({ username: 'alice', password: 'pass12345' })).toEqual({})
  })

  it('只含空格视为空，并且会 trim 后判断长度', () => {
    expect(validateLogin({ username: '   ', password: '      ' })).toEqual({
      username: '用户名必填',
      password: '密码必填',
    })
  })
})