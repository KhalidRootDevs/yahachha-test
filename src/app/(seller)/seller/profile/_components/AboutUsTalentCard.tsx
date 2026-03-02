import CertificatesList from './certificates/certificates-list'
import CreateAndEditExperienceModal from './editModals/create-edit-experience-modal'
import Experience from './Experience'
interface ISellerTalentCardInfo {
  isLoading: boolean
  activeModal: string | ''
  handleCloseModal: () => void
  handleEdit: (name: string) => void // This function must be passed from the parent component
  handleUpdateData: (field: string, value: string) => void
  user: any
  editData?: any
  ownProfile: boolean
  isEdit?: boolean
}

const AboutUsTalentCard = ({
  user,
  isLoading,
  editData,
  ownProfile,
  activeModal,
  handleEdit,
  handleCloseModal,
  handleUpdateData,
  isEdit
}: ISellerTalentCardInfo) => {
  // Transform the certifications data to match the desired format
  const transformedCertifications =
    user?.certifications?.map((cert: any) => ({
      title: cert.title,
      achievedDate: cert.achievedDate.split('T')[0], // Extract only the date part
      image: cert.image
    })) || []
  return (
    <div className="w-full lg:p-0">
      <Experience handleEdit={handleEdit} experiences={user?.experiences || []} isLoading={isLoading} isEdit={isEdit} />
      <CertificatesList isEdit={isEdit} certificates={user?.certifications || []} />
      <CreateAndEditExperienceModal isOpen={activeModal === 'experiences-create'} onClose={handleCloseModal} currentExp={''} />
      <CreateAndEditExperienceModal isOpen={activeModal === 'experiences-edit'} onClose={handleCloseModal} currentExp={editData} />
    </div>
  )
}

export default AboutUsTalentCard
