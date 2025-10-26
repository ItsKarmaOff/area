#!/usr/bin/bash



if pnpm --version > /dev/null; then
    echo "✅ pnpm is installed"
else
    echo "❌ pnpm is not installed"
    exit 1
fi



if pnpm install > /dev/null; then
    echo "✅ Dependencies are installed"
else
    echo "❌ Dependencies cannot be installed"
    exit 1
fi



if pnpm run format > /dev/null; then
    echo "✅ Project formated successfully"
else
    echo "❌ Project cannot be formated"
    exit 1
fi



if pnpm run lint > /dev/null; then
    echo "✅ Project lint successfully"
else
    echo "❌ Project cannot be built"
    exit 1
fi



if pnpm run build > /dev/null; then
    echo "✅ Project builds successfully"
else
    echo "❌ Project cannot be built"
    exit 1
fi



if pnpm run debug > /dev/null; then
    echo "✅ Debugging works successfully"
else
    echo "❌ Some tests failed"
    exit 1
fi



if pnpm run test > /dev/null; then
    echo "✅ All tests passed"
else
    echo "❌ Some tests failed"
    exit 1
fi



echo "All checks passed! You can push your changes."
exit 0
