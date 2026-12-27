import { useParams } from "react-router-dom";
import MobileContainer from "../../components/MobileContainer";
import Header from "../../components/Header";
import useChat from "../../hooks/useChat";
import ChatRoom from "./ChatRoom";
import ConversationList from "./ConversationList";

// Phone: the list or one chat. Desktop: both next to each other.
export default function Chat() {
    const { peerId } = useParams();
    const { connected, conversations, chat, sendMessage } = useChat(peerId);

    return (
        <MobileContainer wide>
            <div className="h-dvh flex flex-col">
                <Header />
                <main className="flex-1 min-h-0 flex border-t border-gray-200">
                    <section
                        className={`${
                            peerId ? "hidden md:flex" : "flex"
                        } w-full md:w-80 shrink-0 flex-col bg-white p-4 md:border-r border-gray-200`}
                    >
                        <ConversationList conversations={conversations} openId={peerId} />
                    </section>
                    <section className={`${peerId ? "flex" : "hidden md:flex"} flex-1 min-w-0 flex-col`}>
                        {peerId ? (
                            // The key gives every chat its own empty text box
                            <ChatRoom key={peerId} chat={chat} connected={connected} onSend={sendMessage} />
                        ) : (
                            <p className="m-auto text-sm text-gray-500">Choose a chat to start.</p>
                        )}
                    </section>
                </main>
            </div>
        </MobileContainer>
    );
}
