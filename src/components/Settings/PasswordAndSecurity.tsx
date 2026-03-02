import Authentication from './2FAuthentication'
import EmailChange from './EmailChange'
import PasswordChange from './PasswordChange'

const PasswordAndSecurity = () => {
  return (
    <div className="space-y-6">
      <PasswordChange />
      <EmailChange />
      <Authentication />
    </div>
  )
}

export default PasswordAndSecurity
