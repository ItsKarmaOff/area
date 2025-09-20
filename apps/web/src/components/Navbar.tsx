import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/ui/navigation-menu"
import { useAuth } from "@/context/auth/auth";
import { Link } from "react-router-dom";
import { Button } from "./ui/button";


function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();

  return (
    <NavigationMenu>
      <NavigationMenuList>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link to="/">Home</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>

        {isAuthenticated && user ? (
          <>
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/user/dashboard">Dashboard</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>

            <NavigationMenuItem>
              <button
                onClick={logout}
                className="px-3 py-2 text-sm font-medium text-red-500 hover:text-red-600"
              >
                Logout
              </button>
            </NavigationMenuItem>
          </>
        ) : (
          <NavigationMenuItem>
            <NavigationMenuLink asChild>
              <Link to="/login">Login</Link>
            </NavigationMenuLink>
          </NavigationMenuItem>
        )}
      </NavigationMenuList>
    </NavigationMenu>
  );
}


export default Navbar
