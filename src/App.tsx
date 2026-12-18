import { Home } from './pages/Home'
import { Onboarding } from './pages/Onboarding'
import { useUserStore } from './store/userStore'

export default function App() {
  const profile = useUserStore((s) => s.profile)

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {profile ? <Home profile={profile} /> : <Onboarding />}
    </div>
  )
}
