/** Source modules import these exact host instances, including their JSX runtime on web. */
export declare const PLUGIN_WEB_RUNTIME_KEY = "t3.plugin-runtime.web.v1";
export declare const pluginReactExports: readonly ["default", "Activity", "Children", "Component", "Fragment", "Profiler", "PureComponent", "StrictMode", "Suspense", "cache", "cacheSignal", "cloneElement", "createContext", "createElement", "createRef", "forwardRef", "isValidElement", "lazy", "memo", "startTransition", "use", "useActionState", "useCallback", "useContext", "useDebugValue", "useDeferredValue", "useEffect", "useEffectEvent", "useId", "useImperativeHandle", "useInsertionEffect", "useLayoutEffect", "useMemo", "useOptimistic", "useReducer", "useRef", "useState", "useSyncExternalStore", "useTransition", "version"];
export declare const definePlugin: <Plugin>(plugin: Plugin) => Plugin;
export declare const pluginEffectModules: Readonly<Record<string, object>>;
/** The compiler needs export names, never another physical copy of the host packages. */
export declare const pluginModuleExports: (modules: Readonly<Record<string, object>>) => {
    [k: string]: string[];
};
export declare const pluginWebModuleExports: {
    react: readonly ["default", "Activity", "Children", "Component", "Fragment", "Profiler", "PureComponent", "StrictMode", "Suspense", "cache", "cacheSignal", "cloneElement", "createContext", "createElement", "createRef", "forwardRef", "isValidElement", "lazy", "memo", "startTransition", "use", "useActionState", "useCallback", "useContext", "useDebugValue", "useDeferredValue", "useEffect", "useEffectEvent", "useId", "useImperativeHandle", "useInsertionEffect", "useLayoutEffect", "useMemo", "useOptimistic", "useReducer", "useRef", "useState", "useSyncExternalStore", "useTransition", "version"];
    "react/jsx-runtime": string[];
    "react/jsx-dev-runtime": string[];
};
export declare function installPluginRuntime(key: string, modules: Readonly<Record<string, object>>): () => void;
