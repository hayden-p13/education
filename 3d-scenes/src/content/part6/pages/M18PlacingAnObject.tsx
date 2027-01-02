import { SkeletonPage } from '../../../components/SkeletonPage'
import { skeletons } from '../skeletons'
import { PlaceInRoom } from '../widgets/placeInRoom/PlaceInRoom'

export default function M18PlacingAnObject() {
  return (
    <>
      <PlaceInRoom />
      <SkeletonPage skeleton={skeletons.l18} />
    </>
  )
}
