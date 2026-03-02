import DeleteConfirmationDialog from '@/components/shared/delete-certificate-dialog'
import { useDeleteSellerExperienceMutation } from '@/store/features/experience/experienceApi'
import { IExperience } from '@/types'
import { BriefcaseBusiness, CirclePlus, Edit, Trash2 } from 'lucide-react'
import { useState } from 'react'

export default function Experience({
  experiences,
  isLoading,
  handleEdit,
  isEdit
}: {
  experiences: IExperience[]
  isLoading: boolean
  handleEdit: any
  isEdit?: boolean
}) {
  const [deleteExperience, { isLoading: deleteLoading }] = useDeleteSellerExperienceMutation()
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const handleDelete = () => {
    setIsDeleteDialogOpen(true)
  }

  return (
    <div className="pt-5">
      <div className="flex items-center justify-between">
        <h3 className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-800 md:text-xl">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-r from-[#02958A] to-[#96DDA5]">
            <BriefcaseBusiness className="h-4 w-4 text-white" />
          </div>
          Working Experience
        </h3>
        {isEdit && (
          <div className="flex items-center gap-2">
            <CirclePlus onClick={() => handleEdit('experiences-create')} className="text-primary h-5 w-5 cursor-pointer" />
          </div>
        )}
      </div>
      {isLoading ? (
        // <SellerExperience />
        <></>
      ) : (
        <>
          {experiences.length < 1 ? (
            <p className="text-md font-medium text-gray-600">No work experience added</p>
          ) : (
            <ul className="mt-2 grid gap-2 space-y-1 text-gray-700">
              {experiences &&
                experiences?.map((item: IExperience) => (
                  <div className="group flex items-center justify-between" key={item.id}>
                    <li className="flex-1">
                      <strong className="block text-base font-semibold">{item?.position || ''}</strong>
                      <span className="text-sm text-gray-600">
                        {item?.name && `${item?.name} –`} {item?.city || 'Nepal'}
                      </span>

                      {/* Website */}
                      {/* {item?.website && (
                        <div className="mt-1 text-sm">
                          <a href={item.website} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                            {item.website}
                          </a>
                        </div>
                      )} */}

                      {/* Years of Experience */}
                      {item?.yearsOfExperience && (
                        <div className="mt-1 text-sm text-gray-500">
                          {item.yearsOfExperience} year
                          {item.yearsOfExperience > 1 ? 's' : ''} of experience
                        </div>
                      )}
                    </li>

                    {isEdit && (
                      <div className="flex items-center gap-2 transition-opacity xl:opacity-0 xl:group-hover:opacity-100">
                        <button onClick={() => !deleteLoading && handleDelete()}>
                          <Trash2 className={`h-4 w-4 text-red-500 ${deleteLoading ? 'cursor-not-allowed opacity-50' : ''}`} />
                        </button>
                        <button onClick={() => !deleteLoading && handleEdit('experiences-edit', item)}>
                          <Edit className={`text-primary h-4 w-4 ${deleteLoading ? 'cursor-not-allowed opacity-50' : ''}`} />
                        </button>
                      </div>
                    )}
                    <DeleteConfirmationDialog
                      isOpen={isDeleteDialogOpen}
                      heading="experience"
                      onClose={() => setIsDeleteDialogOpen(false)}
                      successMassage="Experience deleted successfully"
                      errorMassage="Failed to delete experience"
                      id={item?.id}
                      deleteMutation={deleteExperience}
                      title={item?.name}
                    />
                  </div>
                ))}
            </ul>
          )}
        </>
      )}
    </div>
  )
}
