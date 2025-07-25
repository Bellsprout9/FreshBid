import { Outlet } from 'react-router'
import Header from '../../components/header'
import Footer from '../../components/footer'

export default function DefaultLayout() {
  return (
    <>
      <Header />
      <Outlet />
      <Footer />
    </>
  )
}