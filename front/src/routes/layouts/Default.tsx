import { Outlet } from 'react-router'
import Header from '../../components/header'
import Footer from '../../components/footer'

export default function DefaultLayout() {
  return (
    <>
      <Header />
      {/* 푸터를 항상 아래로 내리기 위해 메인 영역의 최소 높이 지정 */}
      <main className="min-h-screen">
        <Outlet />
      </main>
      <Footer />
    </>
  )
}