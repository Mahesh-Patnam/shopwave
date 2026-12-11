import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Modal from '../components/Modal'

describe('Modal', () => {
  it('focuses the first control and closes on Escape', async () => {
    const onClose = vi.fn()
    render(
      <Modal title="Demo" onClose={onClose}>
        <button>First</button>
        <button>Second</button>
      </Modal>
    )

    expect(screen.getByRole('dialog', { name: 'Demo' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()

    await userEvent.keyboard('{Escape}')
    expect(onClose).toHaveBeenCalled()
  })

  it('keeps focus inside when tabbing past the last control', async () => {
    render(
      <Modal title="Demo" onClose={() => {}}>
        <button>First</button>
        <button>Second</button>
      </Modal>
    )
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'Second' })).toHaveFocus()
    await userEvent.tab()
    expect(screen.getByRole('button', { name: 'First' })).toHaveFocus()
  })
})
