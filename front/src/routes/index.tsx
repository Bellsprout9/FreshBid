<<<<<<< HEAD
import { createBrowserRouter, RouterProvider } from "react-router";
import DefaultLayout from "./layouts/Default";
import Home from "./pages/Home";
import Live from "./pages/Auction/Live";
import Category from "./pages/Auction/Category";
import Chart from "./pages/Chart";
import Login from "./pages/Accounts/Login";
import Register from "./pages/Accounts/Register";
import Mypage from "./pages/Accounts/Mypage";
import Detail from "./pages/Auction/Detail";
import LiveAuction from "./pages/Live/LiveAuction";
import RoomList from "../webrtc-test/RoomList";
import WebRTCPage from "../webrtc-test/WebRTCPage";
import SellerDetail from "./pages/Seller/SellerDetail";
import InquiryDetail from "./pages/Seller/InquiryDetail";
import InquiryCreate from "./pages/Seller/InquiryCreate";

const router = createBrowserRouter([
	{
		element: <DefaultLayout />,
		children: [
			{
				path: "/",
				element: <Home />,
			},
			{
				path: "/live",
				element: <Live />,
			},
			{
				path: "/category",
				element: <Category />,
			},
			{
				path: "/chart",
				element: <Chart />,
			},
			{
				path: "/login",
				element: <Login />,
			},
			{
				path: "/register",
				element: <Register />,
			},
			{
				path: "/mypage",
				element: <Mypage />,
			},
			{
				path: "/auction/detail/:id",
				element: <Detail />,
			},
			{
				path: "/live/:id",
				element: <LiveAuction />,
			},
			{
				path: "/seller/detail/:id",
				element: <SellerDetail />,
			},
			{
				path: "/webrtc/intro",
				element: <RoomList />,
			},
			{
				path: "/webrtc/:id",
				element: <WebRTCPage />,
			},
			{
				path: "/Inquiry/detail/:id",
				element: <InquiryDetail />,
			},
			{
				path: "/seller/detail/:id/inquiry/new",
				element: <InquiryCreate />,
			},
		],
	},
]);
=======
import { createBrowserRouter, RouterProvider } from 'react-router'
import DefaultLayout from './layouts/Default'
import Home from './pages/Home'
import Live from './pages/Auction/LiveAuctionView'
import Category from './pages/Auction/CategoryAuctionView'
import Chart from './pages/Chart'
import Login from './pages/Accounts/Login'
import Register from './pages/Accounts/Register'
import Mypage from './pages/Accounts/Mypage'
import Detail from './pages/Auction/LiveDetail'
import LiveAuction from './pages/Live/LiveAuction'
import SellerDetail from './pages/Seller/SellerDetail'
import InquiryDetail from './pages/Seller/InquiryDetail'
import InquiryCreate from './pages/Seller/InquiryCreate'


const router = createBrowserRouter([
  {
    element: <DefaultLayout />,
    children: [
    {
      path: '/',
      element: <Home />
    },
    {
      path: '/live',
      element: <Live />
    },
    {
      path: '/category',
      element: <Category />
    },
    {
      path: '/chart',
      element: <Chart />
    },
    {
      path: '/login',
      element: <Login />
    },
    {
      path: '/register',
      element: <Register />
    },
    {
      path: '/mypage',
      element: <Mypage />
    },
    {
      path: '/live/detail/:id',
      element: <Detail />
    },
    {
      path: '/live/:id',
      element: <LiveAuction />
    },
    {
    path: '/seller/detail/:id',
    element: < SellerDetail/>
    },
    {
      path: '/Inquiry/detail/:id',
      element: < InquiryDetail />
    },
    {
      path: "/seller/detail/:id/inquiry/new",
      element: <InquiryCreate /> 
    }
  ]}

])
>>>>>>> 82cc8d9 (Front/Data)

export default function Router() {
	return <RouterProvider router={router} />;
}
