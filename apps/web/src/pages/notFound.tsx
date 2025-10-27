import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { Home, Search } from "lucide-react";

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-6">
      <div className="text-center max-w-2xl mx-auto">
        {/* 404 Number */}
        <div className="relative mb-8">
          <h1 className="text-9xl sm:text-[12rem] font-bold text-transparent bg-gradient-to-r from-blue-600 via-purple-600 to-blue-800 bg-clip-text leading-none">
            404
          </h1>
          <div className="absolute inset-0 text-9xl sm:text-[12rem] font-bold text-gray-200 dark:text-gray-800 -z-10 transform translate-x-2 translate-y-2">
            404
          </div>
        </div>

        {/* Error Message */}
        <div className="mb-8">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white font-heading mb-4">
            Page not found
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 font-body leading-relaxed max-w-lg mx-auto">
            Oops! The page you're looking for seems to have been moved, deleted,
            or doesn't exist.
          </p>
        </div>

        {/* Search Suggestion */}
        <div className="mb-8 p-6 bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 rounded-2xl border border-gray-200 dark:border-gray-600">
          <div className="flex items-center justify-center mb-3">
            <Search className="h-6 w-6 text-blue-600 dark:text-blue-400 mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white font-heading">
              Suggestions
            </h3>
          </div>
          <p className="text-sm text-gray-600 dark:text-gray-300 font-body mb-4">
            Maybe you were looking for one of these pages?
          </p>
          <button
            onClick={() => navigate("/user/dashboard")}
            className="p-2 bg-white dark:bg-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-500 transition-colors border border-gray-200 dark:border-gray-500 cursor-pointer"
          >
            Dashboard
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
          <Button
            onClick={() => navigate("/")}
            size="lg"
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 px-8 py-3 text-lg tracking-wide font-body shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105 cursor-pointer"
          >
            <Home className="mr-2 h-5 w-5" />
            Back to home
          </Button>
        </div>

        {/* Decorative Elements */}
        <div className="mt-12 flex justify-center space-x-4 opacity-50">
          <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
          <div
            className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"
            style={{ animationDelay: "0.1s" }}
          ></div>
          <div
            className="w-2 h-2 bg-blue-600 rounded-full animate-bounce"
            style={{ animationDelay: "0.2s" }}
          ></div>
        </div>
      </div>
    </div>
  );
}
