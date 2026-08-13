import type { Directive } from 'vue'

/**
 * Drag-to-scroll for horizontal "slider" containers (overflow-x: auto).
 *
 * Touch devices already scroll these natively, so we only handle the mouse
 * (Telegram Desktop), where a hidden scrollbar leaves the slider unusable.
 * Also converts vertical wheel into horizontal scroll while hovering.
 */
interface DragScrollEl extends HTMLElement {
  __dragScrollCleanup?: () => void
}

export const vDragScroll: Directive<DragScrollEl> = {
  mounted(el) {
    let isDown = false
    let startX = 0
    let startLeft = 0
    let moved = false

    el.style.cursor = 'grab'

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return // touch / pen use native scrolling
      isDown = true
      moved = false
      startX = e.clientX
      startLeft = el.scrollLeft
      el.classList.add('drag-scrolling')
    }

    const onPointerMove = (e: PointerEvent) => {
      if (!isDown) return
      const dx = e.clientX - startX
      if (Math.abs(dx) > 3) moved = true
      el.scrollLeft = startLeft - dx
    }

    const onPointerUp = () => {
      if (!isDown) return
      isDown = false
      el.classList.remove('drag-scrolling')
    }

    // Swallow the click that ends a drag so it doesn't trigger a child (card/tab)
    const onClickCapture = (e: MouseEvent) => {
      if (moved) {
        e.preventDefault()
        e.stopPropagation()
        moved = false
      }
    }

    // Prevent native image/link ghost-drag from hijacking the pointer drag
    const onDragStart = (e: Event) => e.preventDefault()

    // Vertical wheel → horizontal scroll (only while the slider can move that way)
    const onWheel = (e: WheelEvent) => {
      if (e.deltaY === 0 || el.scrollWidth <= el.clientWidth) return
      const max = el.scrollWidth - el.clientWidth
      const canScroll = e.deltaY > 0 ? el.scrollLeft < max - 1 : el.scrollLeft > 0
      if (!canScroll) return
      el.scrollLeft += e.deltaY
      e.preventDefault()
    }

    el.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointermove', onPointerMove)
    window.addEventListener('pointerup', onPointerUp)
    el.addEventListener('click', onClickCapture, true)
    el.addEventListener('dragstart', onDragStart)
    el.addEventListener('wheel', onWheel, { passive: false })

    el.__dragScrollCleanup = () => {
      el.removeEventListener('pointerdown', onPointerDown)
      window.removeEventListener('pointermove', onPointerMove)
      window.removeEventListener('pointerup', onPointerUp)
      el.removeEventListener('click', onClickCapture, true)
      el.removeEventListener('dragstart', onDragStart)
      el.removeEventListener('wheel', onWheel)
    }
  },
  unmounted(el) {
    el.__dragScrollCleanup?.()
  },
}
