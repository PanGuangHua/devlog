import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()
  // jsdom 没有实现 window.alert，你的 store 里会调用它，不处理会刷 "Not implemented"
  vi.stubGlobal('alert', vi.fn())
})

afterEach(() => {
  cleanup()                 // 卸载上一个用例渲染的组件，防止 DOM 串台
  localStorage.clear()      // 清掉 persist 写入的 token
  vi.unstubAllGlobals()     // 撤销 stubGlobal
  vi.restoreAllMocks()      // 还原 spyOn
})