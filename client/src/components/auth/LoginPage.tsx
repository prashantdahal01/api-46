import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import LabelComponent from "../form/LabelComponent";
import { useAuth } from "../../context/auth.context";

interface ICredentials {
  email: string;
  password: string;
}

const CredentialsDTO = yup.object({
  email: yup.string().email("Invalid email format").required("Email is required"),
  password: yup.string().required("Password is required"),
});

const LoginPage: React.FC = () => {
  React.useEffect(() => {
    document.title = "Login Page";
  }, []);

  const navigate = useNavigate();
  const { login } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<ICredentials>({
    defaultValues: { email: "", password: "" },
    resolver: yupResolver(CredentialsDTO),
  });

  const onSubmit = async (data: ICredentials) => {
    try {
      const result = await login({ email: data.email, password: data.password });

      if (!result.success) {
        toast.error(result.message ?? "Invalid email or password");
        return;
      }

      toast.success("Welcome back!");
      reset();

      const role = result.user?.role ?? "customer";
      const redirectPath = role === "admin" ? "/admin/dashboard" : "/user/dashboard";
      navigate(redirectPath, { replace: true });
    } catch (error) {
      console.error("Login failed", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-cyan-50 px-4">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-8 border border-gray-100">
        <h1 className="text-3xl font-semibold text-gray-800 mb-6 text-center underline underline-offset-8">
          Login
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-6">
          <div>
            <LabelComponent htmlFor="email" value="Email" required />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <input
                  {...field}
                  type="email"
                  id="email"
                  placeholder="Enter your email"
                  className={`w-full border ${
                    errors.email ? "border-red-500" : "border-gray-300"
                  } rounded-lg px-4 py-3 mt-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white`}
                />
              )}
            />
            {errors.email && (
              <p className="text-sm text-red-500 italic mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <LabelComponent htmlFor="password" value="Password" required />
            <Controller
              name="password"
              control={control}
              render={({ field }) => (
                <div className="relative">
                  <input
                    {...field}
                    type={showPassword ? "text" : "password"}
                    id="password"
                    placeholder="Enter your password"
                    className={`w-full border ${
                      errors.password ? "border-red-500" : "border-gray-300"
                    } rounded-lg px-4 py-3 mt-1 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500 focus:bg-white pr-12`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500 hover:text-gray-700"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}
            />
            {errors.password && (
              <p className="text-sm text-red-500 italic mt-1">{errors.password.message}</p>
            )}
          </div>

          <div className="text-right">
            <Link
              to="/forget-password"
              className="text-sm text-green-600 hover:text-green-700 font-medium"
            >
              Forgot password?
            </Link>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition duration-200 disabled:cursor-not-allowed disabled:opacity-75"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Checking credentials...
              </span>
            ) : (
              "Login"
            )}
          </button>
        </form>

        <div className="mt-6 text-center text-gray-600">
          Don’t have an account?{" "}
          <Link to="/register" className="text-green-600 font-semibold hover:text-green-700">
            Register
          </Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
