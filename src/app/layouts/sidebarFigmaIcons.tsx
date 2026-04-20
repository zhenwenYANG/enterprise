import { cn } from '@/app/components/ui/utils'
import slot01 from '@/assets/images/icons/sidebar/figma-parts/slot-01.svg'
import slot02 from '@/assets/images/icons/sidebar/figma-parts/slot-02.svg'
import slot03 from '@/assets/images/icons/sidebar/figma-parts/slot-03.svg'
import slot04 from '@/assets/images/icons/sidebar/figma-parts/slot-04.svg'
import slot05 from '@/assets/images/icons/sidebar/figma-parts/slot-05.svg'
import slot06 from '@/assets/images/icons/sidebar/figma-parts/slot-06.svg'
import slot07 from '@/assets/images/icons/sidebar/figma-parts/slot-07.svg'
import slot10 from '@/assets/images/icons/sidebar/figma-parts/slot-10.svg'
import slot12 from '@/assets/images/icons/sidebar/figma-parts/slot-12.svg'
import finderRing from '@/assets/images/icons/sidebar/figma-parts/finder-ring.svg'
import finderStar from '@/assets/images/icons/sidebar/figma-parts/finder-star.svg'
import wandRect from '@/assets/images/icons/sidebar/figma-parts/wand-rect.svg'
import wandStarA from '@/assets/images/icons/sidebar/figma-parts/wand-star-a.svg'
import wandStarB from '@/assets/images/icons/sidebar/figma-parts/wand-star-b.svg'
import abstractDoc from '@/assets/images/icons/sidebar/figma-parts/abstract-doc.svg'
import abstractStar from '@/assets/images/icons/sidebar/figma-parts/abstract-star.svg'
import abstractStarSm from '@/assets/images/icons/sidebar/figma-parts/abstract-star-sm.svg'
import voicePartA from '@/assets/images/icons/sidebar/figma-parts/voice-part-a.svg'
import voicePartB from '@/assets/images/icons/sidebar/figma-parts/voice-part-b.svg'

/** 与 Figma node 2263:10845「menu」前 13 个 Icon Button 一致；8/9/11/13 为组合图标 */
export type SidebarFigmaSlot = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13

const activeImg = '[&_img]:brightness-0 [&_img]:invert'

function FinderComposite() {
  return (
    <div className="relative h-4 w-4 shrink-0">
      <img
        src={finderRing}
        alt=""
        className="pointer-events-none absolute left-[1.33px] top-[1.33px] h-[13.33px] w-[13.33px]"
      />
      <img
        src={finderStar}
        alt=""
        className="pointer-events-none absolute bottom-[8.56px] left-[3.56px] h-[2.883px] w-[2.883px]"
      />
    </div>
  )
}

function MagicWandComposite() {
  return (
    <div className="relative h-4 w-4 shrink-0">
      <img
        src={wandRect}
        alt=""
        className="pointer-events-none absolute left-1/2 top-1/2 h-[10.681px] w-[10.681px] -translate-x-1/2 -translate-y-1/2"
        style={{ marginTop: -1 }}
      />
      <img
        src={wandStarA}
        alt=""
        className="pointer-events-none absolute left-[10.41px] top-[10.08px] h-[4.506px] w-[4.506px]"
      />
      <img
        src={wandStarB}
        alt=""
        className="pointer-events-none absolute bottom-[11.61px] left-[2.94px] h-[4.119px] w-[4.119px]"
      />
    </div>
  )
}

function AbstractComposite() {
  return (
    <div className="relative h-4 w-4 shrink-0">
      <img
        src={abstractDoc}
        alt=""
        className="pointer-events-none absolute left-px top-[1.47px] h-[13.2px] w-[13.33px]"
      />
      <img
        src={abstractStar}
        alt=""
        className="pointer-events-none absolute bottom-[1.75px] left-[10.75px] h-[4.506px] w-[4.506px]"
      />
      <img
        src={abstractStarSm}
        alt=""
        className="pointer-events-none absolute bottom-[6.76px] left-[9.43px] h-[2.471px] w-[2.471px]"
      />
    </div>
  )
}

function VoiceComposite() {
  return (
    <div className="relative h-4 w-4 shrink-0">
      <img
        src={voicePartB}
        alt=""
        className="pointer-events-none absolute left-1/2 top-1/2 h-[11.33px] w-2 -translate-x-1/2 -translate-y-1/2 scale-x-[-1] object-contain"
      />
      <img
        src={voicePartA}
        alt=""
        className="pointer-events-none absolute bottom-[5.5px] left-[1.4px] h-[6.3px] w-[5.3px] object-contain"
      />
    </div>
  )
}

export function SidebarFigmaNavIcon({ slot, active }: { slot: SidebarFigmaSlot; active: boolean }) {
  const wrap = cn(active && activeImg)

  switch (slot) {
    case 1:
      return (
        <div className={wrap}>
          <img src={slot01} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 2:
      return (
        <div className={wrap}>
          <img src={slot02} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 3:
      return (
        <div className={wrap}>
          <img src={slot03} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 4:
      return (
        <div className={wrap}>
          <img src={slot04} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 5:
      return (
        <div className={wrap}>
          <img src={slot05} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 6:
      return (
        <div className={wrap}>
          <img src={slot06} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 7:
      return (
        <div className={wrap}>
          <img src={slot07} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 8:
      return <div className={wrap}><FinderComposite /></div>
    case 9:
      return <div className={wrap}><MagicWandComposite /></div>
    case 10:
      return (
        <div className={wrap}>
          <img src={slot10} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 11:
      return <div className={wrap}><AbstractComposite /></div>
    case 12:
      return (
        <div className={wrap}>
          <img src={slot12} alt="" className="h-4 w-4 object-contain" />
        </div>
      )
    case 13:
      return <div className={wrap}><VoiceComposite /></div>
    default:
      return null
  }
}
