<script setup lang="ts">
import { gsap } from 'gsap'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'

interface TargetCursorProps {
  targetSelector?: string
  spinDuration?: number
  hideDefaultCursor?: boolean
  hoverDuration?: number
  parallaxOn?: boolean
}

const props = withDefaults(defineProps<TargetCursorProps>(), {
  targetSelector: '.cursor-target',
  spinDuration: 2,
  hideDefaultCursor: true,
  hoverDuration: 0.2,
  parallaxOn: true,
})

const cursorRef = ref<HTMLDivElement | null>(null)
const dotRef = ref<HTMLDivElement | null>(null)
const cornersRef = ref<NodeListOf<HTMLDivElement> | null>(null)
const spinTl = ref<gsap.core.Timeline | null>(null)
// 全局隐藏系统光标的 style 标签(用 !important 覆盖子元素自带的 cursor)
let hideCursorStyleEl: HTMLStyleElement | null = null

const isActiveRef = ref(false)

const targetCornerPositionsRef = ref<{ x: number; y: number }[] | null>(null)
const tickerFnRef = ref<(() => void) | null>(null)
const activeStrengthRef = ref({ current: 0 })

const isMobile = computed(() => {
  if (typeof window === 'undefined') return false

  const hasTouchScreen = 'ontouchstart' in window || navigator.maxTouchPoints > 0
  const isSmallScreen = window.innerWidth <= 768
  const userAgent = navigator.userAgent || navigator.vendor
  const mobileRegex = /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i

  const isMobileUserAgent = mobileRegex.test(userAgent.toLowerCase())

  return (hasTouchScreen && isSmallScreen) || isMobileUserAgent
})

const constants = {
  borderWidth: 3,
  cornerSize: 12,
}

const moveCursor = (x: number, y: number) => {
  if (!cursorRef.value) return

  gsap.to(cursorRef.value, {
    x,
    y,
    duration: 0.1,
    ease: 'power3.out',
  })
}

let cleanupFn: (() => void) | null = null
const setup = () => {
  if (isMobile.value || !cursorRef.value) return

  const originalCursor = document.body.style.cursor

  if (props.hideDefaultCursor) {
    // 注入全局 style:用 !important 覆盖所有元素(含 Element Plus 的 input/button)自带的 cursor
    hideCursorStyleEl = document.createElement('style')
    hideCursorStyleEl.textContent = '*, *::before, *::after { cursor: none !important; }'
    document.head.appendChild(hideCursorStyleEl)
  }

  const cursor = cursorRef.value
  cornersRef.value = cursor.querySelectorAll<HTMLDivElement>('.target-cursor-corner')

  let activeTarget: Element | null = null
  let currentLeaveHandler: (() => void) | null = null
  let resumeTimeout: ReturnType<typeof setTimeout> | null = null

  const cleanupTarget = (target: Element) => {
    if (currentLeaveHandler) {
      target.removeEventListener('mouseleave', currentLeaveHandler)
    }

    currentLeaveHandler = null
  }

  gsap.set(cursor, {
    xPercent: -50,
    yPercent: -50,
    x: window.innerWidth / 2,
    y: window.innerHeight / 2,
  })

  const createSpinTimeline = () => {
    if (spinTl.value) {
      spinTl.value.kill()
    }

    spinTl.value = gsap.timeline({ repeat: -1 }).to(cursor, {
      rotation: '+=360',
      duration: props.spinDuration,
      ease: 'none',
    })
  }

  createSpinTimeline()

  const tickerFn = () => {
    // 路由切换等场景:锁定目标已从 DOM 移除,但不会触发 mouseleave
    // 每帧检查 isConnected,若目标已消失则重置光标
    if (activeTarget && !activeTarget.isConnected) {
      currentLeaveHandler?.()
      return
    }
    if (!targetCornerPositionsRef.value || !cursorRef.value || !cornersRef.value) {
      return
    }

    const strength = activeStrengthRef.value.current
    if (strength === 0) return

    const cursorX = gsap.getProperty(cursorRef.value, 'x') as number
    const cursorY = gsap.getProperty(cursorRef.value, 'y') as number
    const corners = Array.from(cornersRef.value)

    corners.forEach((corner, i) => {
      const currentX = gsap.getProperty(corner, 'x') as number
      const currentY = gsap.getProperty(corner, 'y') as number

      const targetX = targetCornerPositionsRef.value![i]!.x - cursorX
      const targetY = targetCornerPositionsRef.value![i]!.y - cursorY
      const finalX = currentX + (targetX - currentX) * strength
      const finalY = currentY + (targetY - currentY) * strength

      const duration = strength >= 0.99 ? (props.parallaxOn ? 0.2 : 0) : 0.05

      gsap.to(corner, {
        x: finalX,
        y: finalY,
        duration,
        ease: duration === 0 ? 'none' : 'power1.out',
        overwrite: 'auto',
      })
    })
  }

  tickerFnRef.value = tickerFn

  const moveHandler = (e: MouseEvent) => moveCursor(e.clientX, e.clientY)

  window.addEventListener('mousemove', moveHandler)

  const scrollHandler = () => {
    if (!activeTarget || !cursorRef.value) return

    const mouseX = gsap.getProperty(cursorRef.value, 'x') as number
    const mouseY = gsap.getProperty(cursorRef.value, 'y') as number

    const elementUnderMouse = document.elementFromPoint(mouseX, mouseY)

    const isStillOverTarget =
      elementUnderMouse &&
      (elementUnderMouse === activeTarget || elementUnderMouse.closest(props.targetSelector) === activeTarget)
    if (!isStillOverTarget) {
      currentLeaveHandler?.()
    }
  }

  window.addEventListener('scroll', scrollHandler, {
    passive: true,
  })

  const mouseDownHandler = () => {
    if (!dotRef.value || !cursorRef.value) return

    gsap.to(dotRef.value, {
      scale: 0.7,
      duration: 0.3,
    })
    gsap.to(cursorRef.value, {
      scale: 0.9,
      duration: 0.2,
    })
  }

  const mouseUpHandler = () => {
    if (!dotRef.value || !cursorRef.value) return

    gsap.to(dotRef.value, {
      scale: 1,
      duration: 0.3,
    })
    gsap.to(cursorRef.value, {
      scale: 1,
      duration: 0.2,
    })
  }

  window.addEventListener('mousedown', mouseDownHandler)
  window.addEventListener('mouseup', mouseUpHandler)

  const enterHandler = (e: MouseEvent) => {
    const directTarget = e.target as Element
    const allTargets: Element[] = []
    let current: Element | null = directTarget

    while (current && current !== document.body) {
      if (current.matches(props.targetSelector)) {
        allTargets.push(current)
      }

      current = current.parentElement
    }

    const target = allTargets[0] || null
    if (!target || !cursorRef.value || !cornersRef.value) return
    if (activeTarget === target) return
    if (activeTarget) {
      cleanupTarget(activeTarget)
    }

    if (resumeTimeout) {
      clearTimeout(resumeTimeout)
      resumeTimeout = null
    }

    activeTarget = target

    const corners = Array.from(cornersRef.value)
    corners.forEach((corner) => gsap.killTweensOf(corner))

    gsap.killTweensOf(cursorRef.value, 'rotation')

    spinTl.value?.pause()

    gsap.set(cursorRef.value, {
      rotation: 0,
    })

    const rect = target.getBoundingClientRect()
    const { borderWidth, cornerSize } = constants

    const cursorX = gsap.getProperty(cursorRef.value, 'x') as number
    const cursorY = gsap.getProperty(cursorRef.value, 'y') as number
    targetCornerPositionsRef.value = [
      {
        x: rect.left - borderWidth,
        y: rect.top - borderWidth,
      },
      {
        x: rect.right + borderWidth - cornerSize,
        y: rect.top - borderWidth,
      },
      {
        x: rect.right + borderWidth - cornerSize,
        y: rect.bottom + borderWidth - cornerSize,
      },
      {
        x: rect.left - borderWidth,
        y: rect.bottom + borderWidth - cornerSize,
      },
    ]

    isActiveRef.value = true
    gsap.ticker.add(tickerFnRef.value!)

    gsap.to(activeStrengthRef.value, {
      current: 1,
      duration: props.hoverDuration,
      ease: 'power2.out',
    })

    corners.forEach((corner, i) => {
      gsap.to(corner, {
        x: targetCornerPositionsRef.value![i]!.x - cursorX,
        y: targetCornerPositionsRef.value![i]!.y - cursorY,
        duration: 0.2,
        ease: 'power2.out',
      })
    })

    const leaveHandler = () => {
      gsap.ticker.remove(tickerFnRef.value!)
      isActiveRef.value = false
      targetCornerPositionsRef.value = null
      gsap.set(activeStrengthRef.value, {
        current: 0,
        overwrite: true,
      })

      activeTarget = null

      if (cornersRef.value) {
        const corners = Array.from(cornersRef.value)
        gsap.killTweensOf(corners)

        const { cornerSize } = constants

        const positions = [
          {
            x: -cornerSize * 1.5,
            y: -cornerSize * 1.5,
          },
          {
            x: cornerSize * 0.5,
            y: -cornerSize * 1.5,
          },
          {
            x: cornerSize * 0.5,
            y: cornerSize * 0.5,
          },
          {
            x: -cornerSize * 1.5,
            y: cornerSize * 0.5,
          },
        ]

        const tl = gsap.timeline()

        corners.forEach((corner, index) => {
          tl.to(
            corner,
            {
              x: positions[index]!.x,
              y: positions[index]!.y,
              duration: 0.3,
              ease: 'power3.out',
            },
            0,
          )
        })
      }

      resumeTimeout = setTimeout(() => {
        if (!activeTarget && cursorRef.value && spinTl.value) {
          const currentRotation = gsap.getProperty(cursorRef.value, 'rotation') as number

          const normalizedRotation = currentRotation % 360

          spinTl.value.kill()

          spinTl.value = gsap.timeline({ repeat: -1 }).to(cursorRef.value, {
            rotation: '+=360',
            duration: props.spinDuration,
            ease: 'none',
          })

          gsap.to(cursorRef.value, {
            rotation: normalizedRotation + 360,
            duration: props.spinDuration * (1 - normalizedRotation / 360),
            ease: 'none',
            onComplete: () => {
              spinTl.value?.restart()
            },
          })
        }

        resumeTimeout = null
      }, 50)

      cleanupTarget(target)
    }

    currentLeaveHandler = leaveHandler

    target.addEventListener('mouseleave', leaveHandler)
  }

  window.addEventListener('mouseover', enterHandler as EventListener)

  cleanupFn = () => {
    if (tickerFnRef.value) {
      gsap.ticker.remove(tickerFnRef.value)
    }

    window.removeEventListener('mousemove', moveHandler)
    window.removeEventListener('mouseover', enterHandler as EventListener)
    window.removeEventListener('scroll', scrollHandler)
    window.removeEventListener('mousedown', mouseDownHandler)
    window.removeEventListener('mouseup', mouseUpHandler)

    if (activeTarget) {
      cleanupTarget(activeTarget)
    }

    spinTl.value?.kill()
    document.body.style.cursor = originalCursor
    // 移除注入的全局隐藏光标 style
    if (hideCursorStyleEl) {
      hideCursorStyleEl.remove()
      hideCursorStyleEl = null
    }
    isActiveRef.value = false
    targetCornerPositionsRef.value = null
    activeStrengthRef.value.current = 0
  }
}

onMounted(() => {
  setup()
})

onBeforeUnmount(() => {
  cleanupFn?.()
})

watch(
  () => [props.targetSelector, props.spinDuration, props.hideDefaultCursor, props.hoverDuration, props.parallaxOn],
  () => {
    cleanupFn?.()
    setup()
  },
)

watch(
  () => props.spinDuration,
  () => {
    if (isMobile.value || !cursorRef.value || !spinTl.value) {
      return
    }

    if (spinTl.value.isActive()) {
      spinTl.value.kill()

      spinTl.value = gsap.timeline({ repeat: -1 }).to(cursorRef.value, {
        rotation: '+=360',
        duration: props.spinDuration,
        ease: 'none',
      })
    }
  },
)
</script>

<template>
  <div v-if="!isMobile" ref="cursorRef" class="target-cursor" :style="{ willChange: 'transform' }">
    <!-- 中心点 -->
    <div ref="dotRef" class="target-cursor-dot" :style="{ willChange: 'transform' }" />

    <!-- 四个角:左上 -->
    <div
      class="target-cursor-corner corner-tl"
      :style="{ willChange: 'transform' }"
    />
    <!-- 右上 -->
    <div
      class="target-cursor-corner corner-tr"
      :style="{ willChange: 'transform' }"
    />
    <!-- 右下 -->
    <div
      class="target-cursor-corner corner-br"
      :style="{ willChange: 'transform' }"
    />
    <!-- 左下 -->
    <div
      class="target-cursor-corner corner-bl"
      :style="{ willChange: 'transform' }"
    />
  </div>
</template>

<style scoped>
.target-cursor {
  position: fixed;
  top: 0;
  left: 0;
  z-index: 9999;
  width: 0;
  height: 0;
  pointer-events: none;
}

.target-cursor-dot {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 4px;
  height: 4px;
  background: #ffffff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  box-shadow: 0 0 8px rgba(255, 255, 255, 0.6);
}

.target-cursor-corner {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 12px;
  height: 12px;
  border: 3px solid #ffffff;
  box-sizing: border-box;
}

/* 左上:只显示上、左边框 */
.corner-tl {
  border-right: 0;
  border-bottom: 0;
  transform: translate(-150%, -150%);
}

/* 右上:只显示上、右边框 */
.corner-tr {
  border-bottom: 0;
  border-left: 0;
  transform: translate(50%, -150%);
}

/* 右下:只显示下、右边框 */
.corner-br {
  border-top: 0;
  border-left: 0;
  transform: translate(50%, 50%);
}

/* 左下:只显示下、左边框 */
.corner-bl {
  border-top: 0;
  border-right: 0;
  transform: translate(-150%, 50%);
}
</style>
