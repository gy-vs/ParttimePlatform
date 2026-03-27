// 组件测试示例
import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'

describe('基础渲染测试', () => {
  it('应该能够渲染基础 HTML 元素', () => {
    render(<button>测试按钮</button>)
    expect(screen.getByText('测试按钮')).toBeInTheDocument()
  })

  it('应该能够渲染带样式的元素', () => {
    render(
      <div className="bg-orange-500 text-white p-4">
        <span>积分充值</span>
      </div>
    )
    expect(screen.getByText('积分充值')).toBeInTheDocument()
  })
})
