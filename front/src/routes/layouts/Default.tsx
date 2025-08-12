import { Outlet } from 'react-router'
import Header from '../../components/header'

export default function DefaultLayout() {
  return (
    <>
      <Header />
      <main className="min-h-screen">
        <Outlet />
      </main>
    </>
  )
}
