import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { useUserContext } from "./components/usercontext";
import DashBoard from "./components/pages/dashboard";
import Login from "./components/pages/login";
import Register from "./components/pages/register";
import Admin from "./components/pages/admin";
import { useEffect, useState } from "react";
import api from "./api";
import Courses from "./components/pages/courses";
import CourseDetail from "./components/pages/courseDetail";
import Profile from "./components/pages/profile";

export default function App() {

  const { state, dispatch } = useUserContext();

  useEffect(() => {

    async function getUserDetail() {

      try {
        dispatch({
          type: "AUTH_STATUS",
          payload: {
            loading: true
          }
        })

        const res = await api.get(`/api/auth/getuserinfo`, { withCredentials: true })

        if (res.status == 200 && res.data) {
          const { pfp, rank, userId, username } = res.data.userinfo;

          if (!userId || !rank) return

          dispatch({
            type: "SET_USERID_ROLE",
            payload: {
              userId,
              rank,
              pfp,
              username
            }
          })

        }
      }
      catch {

      }
      finally {
        dispatch({
          type: "AUTH_STATUS",
          payload: {
            loading: false
          }
        })
      }

    }

    getUserDetail();

  }, [state.userId])

  useEffect(() => {

    const interval = setInterval(() => {
      console.log(state)
    }, 3000);

    return () => { clearInterval(interval) }
  }, [state])


  if (state.loading) return <div>Loading...</div>;


  return (
    <BrowserRouter basename="/vinutha">
      <Routes>
        <Route path="/" element={<DashBoard />}></Route>
        <Route path="/login" element={state.userId ? <Navigate to={'/'} /> : <Login />}></Route>
        <Route path="/register" element={state.userId ? <Navigate to={'/'} /> : <Register />}></Route>

        <Route path="/courses" element={<Courses />}></Route>
        <Route path="/profile" element={<Profile />} />

        <Route path="/admin" element={state.userId && state.rank === 100 ? <Admin /> : <Navigate to={'/'} />}></Route>

        <Route path="/courses/:id" element={state.userId && state.rank >= 10 ? <CourseDetail /> : <Navigate to={'/'} />}></Route>
      </Routes>
    </BrowserRouter>
  )

}