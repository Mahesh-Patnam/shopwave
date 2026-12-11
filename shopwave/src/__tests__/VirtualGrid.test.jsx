import { render, screen } from '@testing-library/react'
import VirtualGrid from '../components/VirtualGrid'

it('only renders the rows near the viewport', () => {
  const items = Array.from({ length: 5000 }, (_, i) => ({ id: i, name: `Item ${i}` }))

  render(
    <VirtualGrid
      items={items}
      rowHeight={300}
      getKey={(i) => i.id}
      renderItem={(i) => <span>{i.name}</span>}
      label="Test list"
    />
  )

  const rendered = screen.getAllByRole('listitem')
  expect(rendered.length).toBeGreaterThan(0)
  expect(rendered.length).toBeLessThan(30)
  expect(screen.getByText('Item 0')).toBeInTheDocument()
  expect(screen.queryByText('Item 4999')).not.toBeInTheDocument()
})
