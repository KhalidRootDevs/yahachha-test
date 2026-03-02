'use client'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import type { IUser } from '@/types'
import { Captions, Edit, Sparkles, User } from 'lucide-react'
import { useState } from 'react'
import AboutUsTalentCard from './AboutUsTalentCard'
import EditDescriptionModal from './editModals/edit-description-modal'
import EditHourlyRateModal from './editModals/edit-hourly-rate-modal'
import EditSkillModal from './editModals/edit-skill-modal'
import EditTitleModal from './editModals/edit-title-modal'

export default function AboutMe({
  user,
  isLoading,
  isEdit = true
}: {
  user: any
  isLoading: boolean
  activeModal: string
  isEdit?: boolean
}) {
  const [activeModal, setActiveModal] = useState<string | null>(null)
  const [hourlyRate, setHourlyRate] = useState(15.0)
  const [editData, setEditData] = useState<any>({})

  const handleEdit = (section: string, data?: any) => {
    setActiveModal(section)
    setEditData(data)
  }

  const handleCloseModal = () => {
    setActiveModal(null)
  }

  const handleUpdateData = (section: string, data: any) => {
    handleCloseModal()
  }

  const handleSaveRate = (newRate: number) => {
    setHourlyRate(newRate)
    // Additional logic if needed
  }

  const allSubCategories = user?.categoriesMobile
    ? user.categoriesMobile.flatMap((category: any) => [
        { id: category.id, name: category.name },
        ...(category.subCategories ? category.subCategories : [])
      ])
    : []

  return (
    <div className="relative">
      <Card
        className="overflow-hidden border-0"
        style={{
          background: 'linear-gradient(180deg,rgba(2, 149, 138, 0.08) 0%, rgba(150, 221, 165, 0) 100%)'
        }}
      >
        {/* Header Section */}
        <div className="relative p-2 text-black lg:p-6 lg:pb-0">
          <div className="relative z-10">
            <div className="mb-4 flex flex-col items-start justify-between lg:flex-row lg:items-center">
              <div className="flex items-center gap-3">
                <div>
                  <div className="mb-2 flex items-center gap-2">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-r from-[#1b9e42] to-[#083112]">
                      <Captions className="h-4 w-4 text-white" />
                    </div>
                    <span className="text-xl font-semibold text-gray-800">Professional Title</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-md font-bold lg:text-2xl">{user?.title || 'No title available'}</h1>
                    {isEdit && (
                      <button
                        onClick={() => handleEdit('title')}
                        className="rounded-lg bg-white/20 p-1.5 transition-all duration-200 hover:scale-105 hover:bg-white/30 lg:bg-white/10"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* <div className={cn('hidden text-right', !isEdit && Number(user?.rate) <= 0 ? 'hidden lg:hidden' : 'hidden lg:block')}>
                <div className="mb-4 flex items-center justify-end gap-2">
                  <Clock className="h-4 w-4" />
                  <span className="text-sm opacity-90">Range Rate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="rounded-xl bg-white/20 px-4 backdrop-blur-sm">
                    <span className="text-2xl font-bold">NPR {user?.rate}</span>
                  </div>
                  {isEdit && (
                    <button
                      onClick={() => handleEdit('rate')}
                      className="rounded-lg bg-white/20 p-1.5 transition-all duration-200 hover:scale-105 hover:bg-white/30 lg:bg-white/10"
                    >
                      <Edit className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div> */}
            </div>
          </div>
        </div>

        <CardContent className="space-y-8 p-2 lg:p-6 lg:pt-0">
          {/* About Section */}
          <div className="group">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-r from-[#023D54] to-[#02958A]">
                <User className="h-4 w-4 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">About Me</h2>
              {isEdit && (
                <button
                  onClick={() => handleEdit('description')}
                  className="ml-auto rounded-lg p-2 text-gray-400 opacity-100 transition-all duration-200 hover:bg-[#96DDA5]/20 hover:text-[#023D54] xl:opacity-0 xl:group-hover:opacity-100"
                >
                  <Edit className="h-4 w-4" />
                </button>
              )}
            </div>
            <div className="rounded-2xl border-l-4 border-[#02958A] p-6">
              <p className="leading-relaxed text-gray-700">{user?.description || 'No description available'}</p>
            </div>
          </div>

          {/* Skills Section */}
          <div className="group">
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-linear-to-r from-[#02958A] to-[#96DDA5]">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <h2 className="text-xl font-semibold text-gray-800">Skills & Expertise</h2>
              {isEdit && (
                <button
                  onClick={() => handleEdit('skill')}
                  className="ml-auto rounded-lg p-2 text-gray-400 opacity-100 transition-all duration-200 hover:bg-[#96DDA5]/20 hover:text-[#023D54] xl:opacity-0 xl:group-hover:opacity-100"
                >
                  <Edit className="h-4 w-4" />
                </button>
              )}
            </div>

            {allSubCategories?.length > 0 ? (
              <div className="space-y-4">
                {/* All Skills */}

                <div>
                  <div className="flex flex-wrap gap-2">
                    {allSubCategories?.map((category: any, index: number) => (
                      <Badge
                        key={category.id}
                        variant="outline"
                        className="cursor-default border-2 border-[#96DDA5]/50 bg-[#96DDA5]/10 px-3 py-1.5 text-xs font-medium text-[#023D54] transition-all duration-300 hover:scale-105 hover:border-[#02958A] hover:bg-[#02958A]/10 hover:text-[#023D54]"
                        style={{ animationDelay: `${(index + 3) * 100}ms` }}
                      >
                        {category.name}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-2xl border-2 border-dashed border-[#96DDA5]/50 bg-linear-to-br from-[#96DDA5]/10 to-[#02958A]/5 py-12 text-center">
                <Sparkles className="mx-auto mb-4 h-12 w-12 text-[#02958A]/60" />
                {isEdit ? (
                  <p className="mb-4 font-medium text-gray-500">Add your skills to showcase your expertise</p>
                ) : (
                  <p className="mb-4 font-medium text-gray-500">No skills added yet</p>
                )}

                {isEdit && (
                  <button
                    onClick={() => handleEdit('skill')}
                    className="rounded-lg bg-linear-to-r from-[#02958A] to-[#96DDA5] px-6 py-2 text-white transition-all duration-200 hover:scale-105 hover:from-[#023D54] hover:to-[#02958A]"
                  >
                    Add Skills
                  </button>
                )}
              </div>
            )}
          </div>
          {/* Additional Info Card */}
          <AboutUsTalentCard
            activeModal={activeModal as string}
            handleCloseModal={handleCloseModal}
            handleUpdateData={handleUpdateData}
            handleEdit={handleEdit}
            editData={editData}
            user={user as IUser}
            isLoading={isLoading}
            ownProfile={Boolean(user?.seller?.id)}
            isEdit={isEdit}
          />
        </CardContent>
      </Card>

      {/* Modals */}
      <EditHourlyRateModal isOpen={activeModal === 'rate'} onClose={handleCloseModal} currentRate={user?.rate} onSave={handleSaveRate} />
      <EditTitleModal isOpen={activeModal === 'title'} onClose={handleCloseModal} currentTitle={user?.title} />
      <EditSkillModal isOpen={activeModal === 'skill'} onClose={handleCloseModal} currentSkills={user?.categoriesMobile} />
      <EditDescriptionModal isOpen={activeModal === 'description'} onClose={handleCloseModal} currentDes={user?.description} />
    </div>
  )
}
