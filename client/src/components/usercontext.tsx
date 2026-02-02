import { createContext, useContext, useReducer } from "react";

const UserContext = createContext(null);

const InitialState = {
    userId: null,
    username: null,
    rank: null,
    pfp:null,
    loading: true
}

function reduce(state, action) {

    switch (action.type) {

        case "AUTH_STATUS": return {
            ...state,
            loading: action.payload.loading
        }

        case "SET_USERID_ROLE":
            return {
                ...state,
                userId: action.payload.userId,
                rank: action.payload.rank,
                pfp:action.payload.pfp?action.payload.pfp:state.pfp,
                username:action.payload.username?action.payload.username:state.username
            }


        default: return state;
    }
}

export default function UserContextProvider({ children }) {
    const [state, dispatch] = useReducer(reduce, InitialState);

    return (
        <UserContext.Provider value={{ state, dispatch }}>
            {children}
        </UserContext.Provider>
    )

}

export function useUserContext() {
    const context = useContext(UserContext);
    if (!context) throw new Error("faked")

    return context;
}