"use client"
import { useEffect, useState } from "react";
import OtpInput from 'react-otp-input';
import { onUserLoginApi, onValidateOtpApi } from "./core/services/auth";
import { EMAIL_REGEX } from "./core/constants/validators";
import Image from "next/image";
import { useLoader } from "./core/hooks/useLoader";
import loginLogo from "../../public/Computer login-amico-min.png";
import { TOKEN_NAME } from "./core/constants/Defaults";
import logo from "../../public/activus-footer-logo.webp";
import { usePathname, useRouter } from "next/navigation";
import { getDecodedToken } from "./core/helpers/storage";
import { RecaptchaVerifier, signInWithPhoneNumber } from 'firebase/auth';
import { firebaseAuth } from "./core/utilis/firebase";
import Mobile from "./shared/icons/Mobile";

declare global {
  interface Window {
    recaptchaVerifier: any
  }
}

type LoginType = "mobile" | "email"

export default function Home() {
  const [errorMessage, setErrorMessage] = useState<string>("")
  const [email, setEmail] = useState<string>("")
  const [isVerification, setIsVerification] = useState<boolean>(false)
  const [otp, setOtp] = useState<string>("")
  const [loginType, setLoginType] = useState<LoginType>("mobile")
  const { showLoader } = useLoader()
  const router = useRouter()
  const pathName = usePathname()

  useEffect(() => {
    const token = getDecodedToken();
    if (!token) {
      router.replace("/")
    } else {
      router.replace("/dashboard")
    }

  }, [pathName, router])

  async function handleOnValidateOtp() {
    showLoader(true)
    const response = await onValidateOtpApi({ otp, email })
    if (response.data && response.status) {
      localStorage.setItem(TOKEN_NAME, response.data.token)
      router.replace("/dashboard")
    }
    else {
      console.log(response.message)
    }
    showLoader(false)
  }

  async function handleOnLogin() {
    showLoader(true)
    const response = await onUserLoginApi({ email })
    if (response.data && response.status) {
      setIsVerification(true)
    } else {
      console.log(response.message)
    }
    showLoader(false)
  }

  function handleOnChangeEmail(value: string) {
    if (!value) {
      setErrorMessage("Email is required")
      return
    }

    if (!EMAIL_REGEX.test(value)) {
      setErrorMessage("Invalid Email ID")
      return
    }

    setEmail(value)
    setErrorMessage("")
  }


  function handleToggleBtn() {
    if (!email) {
      return true
    }

    if (errorMessage) {
      return true
    }
    return false
  }

  function handleCaptc() {
    window.recaptchaVerifier = new RecaptchaVerifier(firebaseAuth, 'sign-in-button', {
      'size': 'invisible',
      'callback': (response: any) => {
        // reCAPTCHA solved, allow signInWithPhoneNumber.
        console.log(response)
      }
    });
  }

  return (
    <>
      <div className="grid grid-cols-2">
        <div className="bg-primary-color h-[100vh] flex flex-col items-center justify-center">
          <div className="flex items-center">
            <Image src={logo} alt="" className="w-[100px] h-[100px]" />
            <h1 className="text-4xl font-bold text-white">Activus</h1>
          </div>
          <Image src={loginLogo} alt="" className="w-[300px] h-[300px]" />
        </div>
        <div className="h-[100vh] flex flex-col gap-2 items-center justify-center ">
          <div className="">
            <h1 className="font-bold text-2xl">Welcome,Login to your account</h1>
            <div className="flex gap-2 mt-2 justify-center">
              <div className="flex gap-2 p-2 border-2 border-gray-300 rounded-md">
                <Mobile fontSize="1.6rem"/>
                <div>
                  <h1 className="f">Mobile</h1>
                </div>
              </div>
              <div className="flex gap-2 p-2 border-2 border-gray-300 rounded-md">
                <Mobile fontSize="1.6rem"/>
                <div>
                  <h1 className="">Email</h1>
                </div>
              </div>
            </div>
          </div>
          {isVerification ?
            (
              <>
                <h1 className="font-bold">Enter Otp</h1>
                <OtpInput
                  value={otp}
                  onChange={value => setOtp(value)}
                  numInputs={6}
                  renderSeparator={<span className="mx-2"> - </span>}
                  inputStyle={{ width: "2rem", height: "2rem", border: "1px solid gray", borderRadius: "3px" }}
                  renderInput={(props) => <input {...props} />}
                />
                <button className="mt-2 p-2 bg-primary-color text-white rounded-md" onClick={() => { handleOnValidateOtp() }}>Verify</button>
              </>
            )
            :
            (
              <>
                <div>
                  <input onChange={(e) => { handleOnChangeEmail(e.target.value) }} className="p-2 border border-gray-300 rounded-md" placeholder="Email" />
                </div>
                <button onClick={handleOnLogin} disabled={handleToggleBtn()} className={`bg-primary-color text-white p-2 rounded-md ${handleToggleBtn() ? "bg-slate-300" : ""}`}>GET OTP</button>
              </>
            )
          }
        </div>
      </div>
    </>
  );
}
