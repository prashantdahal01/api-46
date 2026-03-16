import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useForm, Controller } from "react-hook-form";
import { Eye, EyeOff, Loader2 } from "lucide-react";
import { toast } from "react-hot-toast";
import { useAuth } from "../../context/auth.context";

interface IRegister {
  name: string;
  email: string;
  password: string;
  confirmPassword: string;
  role: "customer" | "seller" | "admin";
  image?: FileList;
}

const RegisterPage: React.FC = () => {
  React.useEffect(() => {
    document.title = "Register Page";
  }, []);

  const navigate = useNavigate();
  const { registerUser } = useAuth();
  const [showPassword, setShowPassword] = React.useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = React.useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
  } = useForm<IRegister>({
    defaultValues: {
      name: "",
      email: "",
      password: "",
      confirmPassword: "",
      role: "customer",
    },
  });

  const submitHandle = async (data: IRegister) => {
    try {
      const result = await registerUser({ ...data });
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      toast.success(result.message || "Registration successful! Check your email to activate your account.");
      reset();
      setTimeout(() => navigate("/login"), 1500);
    } catch (exception: any) {
      console.error("❌ Registration error:", exception);

      if (exception.response?.data?.details) {
        const details = exception.response.data.details;
        Object.keys(details).forEach((key) => {
          toast.error(`${key}: ${details[key]}`);
        });
      } else {
        toast.error("Something went wrong. Please try again.");
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gradient-to-br from-green-50 via-teal-50 to-cyan-100 px-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 w-full max-w-lg border border-gray-200">
        <h1 className="text-4xl font-semibold underline underline-offset-8 text-start text-gray-800 mb-8">
          Register
        </h1>

        <form onSubmit={handleSubmit(submitHandle)} className="w-full flex flex-col gap-6">
          {/* Full Name */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Full Name</label>
            <Controller
              name="name"
              control={control}
              rules={{ required: "Name is required" }}
              render={({ field }) => (
                <input
                  {...field}
                  placeholder="Enter your full name"
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.name ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-green-500`}
                />
              )}
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name.message}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Email</label>
            <Controller
              name="email"
              control={control}
              rules={{
                required: "Email is required",
                pattern: {
                  value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                  message: "Invalid email format",
                },
              }}
              render={({ field }) => (
                <input
                  {...field}
                  placeholder="Enter your email"
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.email ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-green-500`}
                />
              )}
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email.message}</p>}
          </div>

          {/* Password */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Password</label>
            <Controller
              name="password"
              control={control}
              rules={{
                required: "Password is required",
                minLength: { value: 6, message: "Minimum 6 characters" },
              }}
              render={({ field }) => (
                <div className="relative">
                  <input
                    {...field}
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    className={`w-full px-4 py-3 rounded-lg border ${
                      errors.password ? "border-red-500" : "border-gray-300"
                    } pr-12 focus:ring-2 focus:ring-green-500`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}
            />
            {errors.password && <p className="text-red-500 text-sm mt-1">{errors.password.message}</p>}
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Confirm Password</label>
            <Controller
              name="confirmPassword"
              control={control}
              rules={{
                required: "Please confirm your password",
                validate: (value) => value === watch("password") || "Passwords do not match",
              }}
              render={({ field }) => (
                <div className="relative">
                  <input
                    {...field}
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    className={`w-full px-4 py-3 rounded-lg border ${
                      errors.confirmPassword ? "border-red-500" : "border-gray-300"
                    } pr-12 focus:ring-2 focus:ring-green-500`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword((prev) => !prev)}
                    className="absolute inset-y-0 right-3 flex items-center text-gray-500"
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              )}
            />
            {errors.confirmPassword && (
              <p className="text-red-500 text-sm mt-1">{errors.confirmPassword.message}</p>
            )}
          </div>

          {/* Role */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Role</label>
            <Controller
              name="role"
              control={control}
              rules={{ required: "Please select a role" }}
              render={({ field }) => (
                <select
                  {...field}
                  className={`w-full px-4 py-3 rounded-lg border ${
                    errors.role ? "border-red-500" : "border-gray-300"
                  } focus:ring-2 focus:ring-green-500`}
                >
                  <option value="customer">Customer</option>
                  <option value="seller">Seller</option>
                  <option value="admin">Admin</option>
                </select>
              )}
            />
            {errors.role && <p className="text-red-500 text-sm mt-1">{errors.role.message}</p>}
          </div>

          {/* Image */}
          <div>
            <label className="block font-medium text-gray-700 mb-1">Profile Image</label>
            <Controller
              name="image"
              control={control}
              render={({ field: { value: _value, onChange, ...rest } }) => (
                <input
                  {...rest}
                  type="file"
                  accept="image/*"
                  onChange={(e) => onChange(e.target.files ?? undefined)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500"
                />
              )}
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 focus:ring-2 focus:ring-green-500 disabled:opacity-75"
          >
            {isSubmitting ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                Processing...
              </span>
            ) : (
              "Register"
            )}
          </button>
        </form>

        <div className="w-full flex flex-col items-center mt-6 gap-2">
          <p className="text-gray-700 text-sm">Already have an account?</p>
          <Link to="/login" className="italic text-gray-900 underline hover:text-green-700">
            Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
