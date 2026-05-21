
export interface WhatsAppMessage {
    date: string;
    time: string;
    sender: string;
    message: string;
    raw: string;
}

export const parseWhatsAppText = (text: string): WhatsAppMessage[] => {
    const lines = text.split('\n');
    const messages: WhatsAppMessage[] = [];
    const regexIOS = /^\[(\d{1,2}\.\d{1,2}\.\d{4}), (\d{1,2}:\d{2}:\d{2})\] (.+?): (.*)/; // [12.05.2024, 14:30:00] Name: Message
    const regexAndroid = /^(\d{1,2}\/\d{1,2}\/\d{2,4}), (\d{1,2}:\d{2}) - (.+?): (.*)/; // 12/05/2024, 14:30 - Name: Message
    
    // Loose fallback for simpler copy-pastes
    const regexSimple = /^(\d{1,2}:\d{2}) - (.+?): (.*)/; 

    let currentMessage: WhatsAppMessage | null = null;

    lines.forEach(line => {
        let match = line.match(regexIOS) || line.match(regexAndroid);
        
        if (match) {
            // New Message Found
            if (currentMessage) messages.push(currentMessage);
            
            currentMessage = {
                date: match[1],
                time: match[2],
                sender: match[3],
                message: match[4],
                raw: line
            };
        } else if (currentMessage) {
            // Multiline message append
            currentMessage.message += '\n' + line;
        }
    });

    if (currentMessage) messages.push(currentMessage);

    return messages;
};

export const formatWhatsAppForAI = (messages: WhatsAppMessage[]): string => {
    if (messages.length === 0) return "";
    
    // Identify participants
    const senders = Array.from(new Set(messages.map(m => m.sender)));
    
    let output = `**WHATSAPP TRANSCRIPT IMPORT**\n`;
    output += `*Participants: ${senders.join(', ')}*\n`;
    output += `*Total Messages: ${messages.length}*\n\n---\n\n`;

    messages.forEach(msg => {
        output += `**${msg.sender}** [${msg.time}]: ${msg.message}\n`;
    });

    output += `\n---\n[SYSTEM NOTE]: Analyze the conversation above based on the user's next prompt.`;
    return output;
};
