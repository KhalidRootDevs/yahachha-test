import { Pathparams } from '@/types'
import EditJobPostHome from './EditJobPostHome'

export default async function page({ params }: Pathparams) {
  const { id } = await params
  return (
    <div className="mx-auto max-w-7xl">
      <EditJobPostHome id={id} />
    </div>
  )
}
