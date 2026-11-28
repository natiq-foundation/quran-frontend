import { OptionsProvider, useOptions } from "./context/optionsContext";
import { ThemeProvider } from "@yakad/ui";
import Router from "./router";

function AppContent() {
    const [options] = useOptions();

    return (
        <ThemeProvider defaultTheme={options.themeMode ?? "system"}>
            <Router />
        </ThemeProvider>
    );
}

function App() {
    return (
        <OptionsProvider>
            <AppContent />
        </OptionsProvider>
    );
}

export default App;