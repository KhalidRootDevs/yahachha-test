import UserProfileUploadImageForm from '@/components/Settings/UserProfileUploadImageForm'
import { RootState } from '@/store'
import { useSelector } from 'react-redux'
import { Card, CardContent } from '../ui/card'
import UserInformationForm from './UserInformationForm'

const UserProfileInformation = () => {
  const { user }: any = useSelector((state: RootState) => state?.auth?.user)
  return (
    <Card className="py-2 md:py-4 lg:py-6">
      <CardContent className="space-y-2 rounded-lg bg-white p-2 sm:p-5">
        <div className="container mx-auto p-1 sm:p-6">
          <UserProfileUploadImageForm user={user} />
          <UserInformationForm />
        </div>
      </CardContent>
    </Card>
  )
}

export default UserProfileInformation
