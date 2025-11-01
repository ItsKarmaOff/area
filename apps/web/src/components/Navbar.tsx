import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
} from "@/components/ui/navigation-menu";
import { useAuth } from "@/context/auth/auth";
import { Link } from "react-router-dom";
import { LogOut, Home, LayoutDashboard, LogIn } from "lucide-react";
import LogoArea from "@/assets/logoArea.png";

function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <nav className="border-b border-gray-200/60 bg-white/98 backdrop-blur-2xl sticky top-0 z-50 shadow-sm">
      <div className="max-w-8xl mx-auto px-8">
        <div className="flex items-center justify-between h-20">
          <div className="flex items-center gap-12">
            <Link
              to="/"
              className="w-[160px] h-[100px] flex items-center hover:opacity-90 transition-opacity"
            >
              <img
                src={LogoArea}
                alt="Logo of the area application"
                className="object-contain"
              />
            </Link>

            <NavigationMenu>
              <NavigationMenuList className="flex items-center gap-2">
                <NavigationMenuItem>
                  <NavigationMenuLink asChild>
                    <Link
                      to="/"
                      className="flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:text-gray-900 hover:bg-gradient-to-r hover:from-gray-100/80 hover:to-gray-50 transition-all duration-200 border border-transparent hover:border-gray-200"
                    >
                      <Home className="w-5 h-5" />
                      <span>Home</span>
                    </Link>
                  </NavigationMenuLink>
                </NavigationMenuItem>

                {isAuthenticated && user && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/user/dashboard"
                        className="flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:text-purple-700 hover:bg-gradient-to-r hover:from-purple-50 hover:to-blue-50 transition-all duration-200 border border-transparent hover:border-purple-200"
                      >
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Dashboard</span>
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}

                {isAuthenticated && user?.role === "admin" && (
                  <NavigationMenuItem>
                    <NavigationMenuLink asChild>
                      <Link
                        to="/admin/dashboard"
                        className="flex items-center gap-3 px-6 py-3 rounded-xl text-sm font-semibold text-gray-700 hover:text-indigo-700 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-blue-50 transition-all duration-200 border border-transparent hover:border-indigo-200"
                      >
                        <LayoutDashboard className="w-5 h-5" />
                        <span>Admin</span>
                      </Link>
                    </NavigationMenuLink>
                  </NavigationMenuItem>
                )}
              </NavigationMenuList>
            </NavigationMenu>
          </div>

          <div className="flex items-center">
            {isAuthenticated && user ? (
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-3 px-5 py-2.5 rounded-xl bg-gradient-to-br from-gray-50 via-white to-gray-50 border border-gray-200/80 shadow-sm hover:shadow-md transition-shadow duration-200">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 via-blue-500 to-indigo-600 flex items-center justify-center text-white text-sm font-bold shadow-md ring-2 ring-white">
                    {user.email?.[0]?.toUpperCase() || "U"}
                  </div>
                  <span className="text-sm font-semibold text-gray-800 hidden sm:block">
                    {user.email?.split("@")[0]}
                  </span>
                  <span className="text-sm text-gray-500 hidden md:block">
                    ({user.role.charAt(0).toUpperCase() + user.role.slice(1)})
                  </span>
                </div>

                <button
                  onClick={logout}
                  className="flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-semibold text-red-600 hover:text-white hover:bg-gradient-to-r hover:from-red-500 hover:to-red-600 transition-all duration-200 border border-red-200/80 hover:border-red-600 shadow-sm hover:shadow-md cursor-pointer"
                >
                  <LogOut className="w-5 h-5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-3 px-7 py-3 rounded-xl text-sm font-bold text-white bg-gradient-to-r from-purple-600 via-blue-600 to-indigo-600 hover:from-purple-700 hover:via-blue-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl"
              >
                <LogIn className="w-5 h-5" />
                <span>Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
