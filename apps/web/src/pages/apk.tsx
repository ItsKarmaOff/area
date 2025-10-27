import { useLocation, useNavigate } from "react-router-dom";
import { ArrowDownToLine, ArrowRight, Clock, GitBranch, Mail, MessageSquare, Zap } from "lucide-react";
import { useEffect } from "react";

export default function APKDownload() {
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    // Si on est sur /client.apk, lancer le téléchargement automatiquement
    if (location.pathname === "/client.apk")
      launchDownload();
  }, []);

  const launchDownload = () => {
    const apkUrl = '/public/client.apk';
    window.location.href = apkUrl;
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-gray-50">
      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="text-center">
          <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
            Automate your workflow
            <span className="block mt-2 bg-gradient-to-r from-red-600 via-purple-600 to-blue-600 bg-clip-text text-transparent">
              with our Mobile App
            </span>
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Connect your favorite apps and services to create powerful
            automations. No code required.
          </p>
          <div className="flex gap-4 justify-center">
            <button
              onClick={launchDownload}
              className="px-8 py-3 bg-gradient-to-r from-red-600 to-purple-600 text-white rounded-lg font-semibold hover:shadow-lg transition-all duration-200 flex items-center gap-2 cursor-pointer"
            >
              Download APK
              <ArrowDownToLine className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Integrations Showcase */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Connect your favorite services
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-red-400 hover:shadow-lg transition-all duration-200 text-center">
            <div className="w-12 h-12 mx-auto bg-red-50 rounded-lg flex items-center justify-center mb-3">
              <Mail className="w-6 h-6 text-red-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Gmail</h3>
            <p className="text-sm text-gray-500 mt-1">Email automation</p>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-purple-400 hover:shadow-lg transition-all duration-200 text-center">
            <div className="w-12 h-12 mx-auto bg-purple-50 rounded-lg flex items-center justify-center mb-3">
              <MessageSquare className="w-6 h-6 text-purple-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Discord</h3>
            <p className="text-sm text-gray-500 mt-1">Chat integration</p>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-gray-800 hover:shadow-lg transition-all duration-200 text-center">
            <div className="w-12 h-12 mx-auto bg-gray-100 rounded-lg flex items-center justify-center mb-3">
              <GitBranch className="w-6 h-6 text-gray-800" />
            </div>
            <h3 className="font-semibold text-gray-900">GitHub</h3>
            <p className="text-sm text-gray-500 mt-1">Code workflows</p>
          </div>

          <div className="bg-white border-2 border-gray-200 rounded-xl p-6 hover:border-blue-400 hover:shadow-lg transition-all duration-200 text-center">
            <div className="w-12 h-12 mx-auto bg-blue-50 rounded-lg flex items-center justify-center mb-3">
              <Clock className="w-6 h-6 text-blue-600" />
            </div>
            <h3 className="font-semibold text-gray-900">Schedule</h3>
            <p className="text-sm text-gray-500 mt-1">Time-based triggers</p>
          </div>
        </div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">
          Why choose our platform?
        </h2>
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-red-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
              <Zap className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Lightning Fast
            </h3>
            <p className="text-gray-600">
              Create powerful automations in minutes. Our visual workflow
              builder makes it easy to connect services.
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-blue-600 rounded-lg flex items-center justify-center mb-4">
              <GitBranch className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Flexible Workflows
            </h3>
            <p className="text-gray-600">
              Build complex automations with triggers, actions, and conditions.
              Full control over your workflow logic.
            </p>
          </div>

          <div className="bg-white rounded-xl p-8 border border-gray-200 hover:shadow-lg transition-shadow">
            <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center mb-4">
              <Clock className="w-7 h-7 text-white" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-3">
              Always Running
            </h3>
            <p className="text-gray-600">
              Your workflows run 24/7 in the cloud. Set it and forget it - we
              handle the rest.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="bg-gradient-to-r from-red-600 via-purple-600 to-blue-600 rounded-2xl p-12 text-center">
          <h2 className="text-4xl font-bold text-white mb-4">
            Ready to automate your workflow?
          </h2>
          <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
            Join thousands of users who are saving time and boosting
            productivity with our automation platform.
          </p>
          <button
            onClick={() => navigate("/user/dashboard")}
            className="px-8 py-4 bg-white text-gray-900 rounded-lg font-semibold hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
          >
            Start Automating Now in our Web App
            <ArrowRight className="w-5 h-5" />
          </button>
          <button
            onClick={() => navigate("/client.apk")}
            className="ml-4 px-8 py-4 bg-white text-gray-900 rounded-lg font-semibold hover:shadow-xl transition-all duration-200 inline-flex items-center gap-2 cursor-pointer"
          >
            Download APK
            <ArrowDownToLine className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center text-gray-600">
            <p className="text-sm">
              © 2025 Workflow Automation Platform. Built with modern tools for
              modern teams.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
