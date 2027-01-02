import { SkeletonPage } from '../../../components/SkeletonPage'
import { skeletons } from '../skeletons'
import { SplatRoom } from '../widgets/splatRoom/SplatRoom'

export default function M10DrawingMillions() {
  return (
    <div className="m10">
      <SplatRoom />
      <SkeletonPage skeleton={skeletons.l10} />
    </div>
  )
}
