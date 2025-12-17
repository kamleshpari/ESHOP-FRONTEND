import { useState, useEffect } from "react";
import { X, Mail, Lock, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation } from "react-router-dom";
import { toggleAuthPopup } from "../../store/slices/popupSlice";
import { forgotPassword, resetPassword,register,login } from "../../store/slices/authSlice";

const LoginModal = () => {

  const dispatch=useDispatch();
  const location=useLocation();

  const {authUser,isSigningUp,isLoggingIn,isRequestingForToken}=useSelector((state)=>state.auth);
  const {isAuthPopupOpen} =useSelector((state)=>state.popup);

  const [mode,setMode] =useState("signin");
  const [formData,setFormData]=useState({
    name:"",
    email:"",
    password:"",
    confirmPassword:"",
  });

  //Datect reset password URL and open popup with reset mode
  useEffect(()=>{
    if(location.pathname.startsWith("/password/reset/")){
      setMode("reset");
      //dispatch open auth popup action
      dispatch(toggleAuthPopup());
    }
  },[location.pathname,dispatch]);

  const handleSubmit=(e)=>{
    e.preventDefault();

    const data = new FormData();
    data.append("email",formData.email);
    data.append("password",formData.password);
    if(mode==="signup") data.append("name",formData.name);

    if(mode=== "forgot"){
      dispatch(forgotPassword({email:formData.email})).then(()=>{
        dispatch(toggleAuthPopup());
        setMode("signin");
      });
      return;
    }
    if(mode=== "reset"){
      const token = location.pathname.split("/").pop();
      dispatch(resetPassword({token,password:formData.password,confirmPassword:formData.confirmPassword,
      })
    );
      return;
    }
    if(mode==="signup"){
      //dispatch login action
      dispatch(register(data));
    }else{
      //dispatch signup action
      dispatch(login(data));
    }
    if(authUser){
      setFormData({
        name:"",
        email:"",
        password:"",
        confirmPassword:"",
      });
    }
  };
  if(isAuthPopupOpen || authUser) return null;

  let isLoading = isSigningUp || isLoggingIn || isRequestingForToken; 


  return <>
  
  <div className="fixed inset-0 z-50 flex items-center justify-center">
    <div className="absolute inset-0 backdrop-blur-md bg-[hsla(var(--glass-bg))]"/>

    <div className="relative z-10  glass-panel w-full max-w-md mx-4 animate-fade-in-up">
      {/**Modal Header */ }
      <div className="flex items-center justify-between mb-6 ">
        <h2 className="text-2xl font-bold text-primary ">
          {
            mode ==="reset"
            ?"Reset Password"
            :mode==="signup"
            ?"create an account"
            :mode==="forgot"?
            "Forgot Password"
            :"Welcome Back"
          }
        </h2>
        <button onClick={()=>dispatch(toggleAuthPopup())} className="p-2 rounded-lg glass-card hover:glow-on-hover animate-smooth"
          >
          <X  className="w-5 h-5 text-primary"/>
        </button>
      </div>
      {/*Form */ }
      <form onSubmit={handleSubmit} className="space-y-4">
        {/**FullName Field for Signup Mode */ }
        {mode ==="signup" &&(
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
              <input
                type="text"
                placeholder="Full Name"
                value={formData.name}
                onChange={(e)=>{setFormData({...formData,name:e.target.value});
              }}
                className="w-full pl-10 py-3 pr-4 bg-secondary  border border-border rounded-lg focus:outline-none "
                required
              />
            </div>
          )}
        {/**Email always accept reset mode */ }
        {
          mode !=="reset" &&(
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
              <input
                type="email"
                placeholder="Email Address"
                value={formData.email}
                onChange={(e)=>{setFormData({...formData,email:e.target.value});
              }}
                className="w-full pl-10 py-3 pr-4 bg-secondary  border border-border rounded-lg focus:outline-none "
                required
              />
            </div>
          )}

        {/**Password always accept forgot mode */ }
         {mode !=="forgot" &&(
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
              <input
                type="password"
                placeholder="Password"
                value={formData.password}
                onChange={(e)=>{setFormData({...formData,password:e.target.value});
              }}
                className="w-full pl-10 py-3 pr-4 bg-secondary  border border-border rounded-lg focus:outline-none "
                required
              />
            </div>
          )}

        {/**Confirm Password only visiable for Reset Modes */ }
        {mode ==="reset" &&(
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground"/>
              <input
                type="password"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={(e)=>{setFormData({...formData,confirmPassword:e.target.value});
              }}
                className="w-full pl-10 py-3 pr-4 bg-secondary  border border-border rounded-lg focus:outline-none "
                required
              />
            </div>
          )}

          {/**toggle forgot password  Button / link */ }

          {mode ==="signin" &&(
              <div className="text-right text-sm">
                <button type="button" onClick={()=>setMode("forgot")} className="text-primary hover:text-accent animate-smooth"
                  >
                  Forgot Password?
                </button>
              </div>
            )}

            {/*Submit Button */ }
            <button type="submit" disabled={isLoading} className={`w-full py-3 gradient-primary flex justify-center items-center gap-2 text-primary-foreground rounded-lg font-semibold animate-smooth ${isLoading ? "opacity-70 cursor-not-allowed":"hover:glow-on-hover"
            }`}
            >
              {isLoading ? (
                <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"/>
                <span>
                  {mode ==="reset"
                  ?"Resetting password..."
                  :mode==="signup"
                  ?"Signing up..."
                  :mode==="forgot"
                  ?"Requesting for email..."
                  :"Signing in..."} {" "}
                </span>
              </>
              ):mode ==="reset" ? (
                "Reset Password"
              ):mode==="signup"? (
                "Create Account"
              ):mode==="forgot"? (
                "Send Reset Email"
              ):(
              "Sign In"
              )}
            </button>
      </form>

              {/* Toggle mode */ }
              {["signin","signup"].includes(mode)&&(
                <div className="mt-6 text-center">
                  <button type="button" onClick={()=>{
                    setMode((prev)=>(prev==="signup" ? "signin" : "signup")); 
                  }}
                  className="text-primary hover:text-accent animate-smooth"
                  >
                    {
                      mode==="signup" ? "Already have an account? Sign In" :"Don't have an account? Sign Up"
                    }
                  </button>
                </div>
              )}


    </div>
  </div>

  </>;
};

export default LoginModal;
