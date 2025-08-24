import { Outlet, useNavigate } from "react-router-dom";
import { getCookie } from "../helpers/cookie";
import { useEffect } from "react";

function PrivateRoute() {
  const token = getCookie("id");
  const navigate = useNavigate()
  //đáng lẽ là dùng islogin bên layout khỏi cần, nhưng mình sử lý rồi.
  useEffect(()=> {if (!token) navigate("/login")})
  return (
    <>
    {token ? <Outlet/> : ""}
    </>
  )
}
export default PrivateRoute;