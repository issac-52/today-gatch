import { MainScreen } from './pages/MainScreen'
import { Onboarding } from './pages/Onboarding'
import { useUserStore } from './store/userStore'

export default function App() {
  const profile = useUserStore((s) => s.profile)

  return (
    <div className="mx-auto min-h-dvh max-w-md">
      {profile ? <MainScreen profile={profile} /> : <Onboarding />}
    </div>
  )
}
