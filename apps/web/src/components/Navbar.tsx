import {
  NavigationMenu,
  NavigationMenuItem,
  NavigationMenuLink,
} from "@/components/ui/navigation-menu"
import { useAuth } from "@/context/auth/auth";
import { Link } from "react-router-dom"

function Navbar() {
  const { user, isAuthenticated } = useAuth();
  return (
    <div>
      <NavigationMenu>
        <NavigationMenuItem>
          <NavigationMenuLink asChild>
            <Link to="/">Home</Link>
          </NavigationMenuLink>
        </NavigationMenuItem>
        {
          isAuthenticated && user ?
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/user/dashboard">Dashboard</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
            :
            <NavigationMenuItem>
              <NavigationMenuLink asChild>
                <Link to="/login">Login</Link>
              </NavigationMenuLink>
            </NavigationMenuItem>
        }
      </NavigationMenu>
    </div>
  )
}

export default Navbar
