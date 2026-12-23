import { Suspense, type ComponentProps } from 'react'
import { HandModel } from './HandModel'
import { Stage } from './Stage'

export function Hero3DView(props: ComponentProps<typeof HandModel>) {
  return (
    <Stage>
      <Suspense fallback={null}>
        <HandModel {...props} />
      </Suspense>
    </Stage>
  )
}
