import Home from './home'
import { useState } from 'react'

const App = () => {

  const [emaildata, setEmaildata] = useState("")
  const [passdata, setPassdata] = useState("")
  const [logindata, setLogindata] = useState({})

  // Combine both fields into one object
  const objectsdata = {
    email: emaildata,
    password: passdata
  }

  const buttonClick = () => {
    sessionStorage.setItem("logindata", JSON.stringify(objectsdata))
    const result = JSON.parse(sessionStorage.getItem("logindata"))
    setLogindata(result)
  }

  const passFunction = (e) => {
    setPassdata(e.target.value)
  }

  const emailFunction = (e) => {
    setEmaildata(e.target.value)
  }

  return (
    <div>
      <h1>LOGIN {logindata.password}</h1>

      <input
        placeholder='Enter Email'
        onChange={emailFunction}
      />

      <input
        placeholder='Enter Password'
        type='password'
        onChange={passFunction}
      />

      <button onClick={buttonClick}>Submit</button>

      {/* Passing props to Home */}
      <Home data={logindata.password} />
    </div>
  )
}

export default App
