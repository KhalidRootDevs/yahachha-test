import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle
} from '@/components/ui/alert-dialog'
import { useCloseProjectMutation } from '@/store/features/project/projectApi'
import { AlertTriangle, CheckCircle2, Loader2, Lock, Users } from 'lucide-react'
import toast from 'react-hot-toast'

const CompleteProjectModal = ({ isOpen, onClose, projectId }: { isOpen: boolean; onClose: any; projectId: string }) => {
  const [closeProject, { isLoading }] = useCloseProjectMutation()

  const handleDelete = async () => {
    try {
      const res = await closeProject(projectId).unwrap()
      if (res) {
        toast.success('Project closed successfully')
        onClose()
      }
    } catch (error: any) {
      toast.error(error?.data?.message)
    }
  }
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent className="sm:max-w-[520px]">
        <AlertDialogHeader className="space-y-4">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100">
            <CheckCircle2 className="h-6 w-6 text-green-600" />
          </div>
          <div className="text-center">
            <AlertDialogTitle className="text-xl font-semibold text-gray-900">Mark Project as Complete</AlertDialogTitle>
            <AlertDialogDescription className="mt-2 text-sm text-gray-500">
              This action will finalize your project and close it for further modifications
            </AlertDialogDescription>
          </div>
        </AlertDialogHeader>

        <div className="space-y-4">
          {/* Warning Section */}
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <div className="flex items-start gap-3">
              <div className="shrink-0">
                <AlertTriangle className="h-5 w-5 text-amber-600" />
              </div>
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-amber-800">Important: This action cannot be undone</h4>
                <p className="text-sm text-amber-700">Once marked as complete, this project will be permanently closed and archived.</p>
              </div>
            </div>
          </div>

          {/* Restrictions List */}
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-900">After completion, you will not be able to:</h4>
            <div className="space-y-2">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Users className="h-4 w-4 text-gray-400" />
                <span>Hire additional sellers or team members</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Lock className="h-4 w-4 text-gray-400" />
                <span>Modify project requirements or deliverables</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <AlertTriangle className="h-4 w-4 text-gray-400" />
                <span>Reopen or make changes to the project scope</span>
              </div>
            </div>
          </div>

          {/* Confirmation Text */}
          <div className="rounded-lg bg-gray-50 p-4">
            <p className="text-sm text-gray-600">
              By clicking <span className="font-medium text-gray-900">"Complete Project"</span>, you confirm that all work has been
              delivered to your satisfaction and you're ready to finalize this project.
            </p>
          </div>
        </div>

        <AlertDialogFooter className="gap-3 pt-6">
          <AlertDialogCancel className="flex-1 rounded-lg border-gray-300 text-gray-700 hover:bg-gray-50">Cancel</AlertDialogCancel>

          <AlertDialogAction
            onClick={handleDelete}
            disabled={isLoading}
            className="flex-1 rounded-lg bg-green-600 text-white hover:bg-green-700 focus:ring-2 focus:ring-green-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isLoading ? (
              <div className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" />
                Completing...
              </div>
            ) : (
              'Complete Project'
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}

export default CompleteProjectModal
