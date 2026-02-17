let recognition;

function startListening(){

    if(!('webkitSpeechRecognition' in window)){
        alert("❌ Use Google Chrome");
        return;
    }

    recognition = new webkitSpeechRecognition();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;

    recognition.start();
    document.getElementById("status").innerText = "🎤 Listening... Speak now";

    recognition.onresult = function(event){

        let text =
            event.results[event.results.length-1][0]
            .transcript.toLowerCase();

        document.getElementById("status").innerText =
            "You said: " + text;

        // 🔴 SOS words detect
        if(
            text.includes("help") ||
            text.includes("sos") ||
            text.includes("save me")
        ){
            document.getElementById("status").innerText =
                "🚨 SOS Triggered... Sending alert";

            sendSOS(text);
            stopListening();
        }
    };

    recognition.onerror = function(e){
        document.getElementById("status").innerText =
            "Error: " + e.error;
    };

    recognition.onend = function(){
        document.getElementById("status").innerText =
            "Stopped Listening";
    };
}


function stopListening(){
    if(recognition){
        recognition.stop();
    }
}



//// 🔴 MAIN SOS FUNCTION
function sendSOS(voiceText){

    navigator.geolocation.getCurrentPosition(position=>{

        let lat = position.coords.latitude;
        let lon = position.coords.longitude;

        let locationLink =
            `https://maps.google.com/?q=${lat},${lon}`;

        let contacts =
            JSON.parse(localStorage.getItem("contacts") || "[]");

        if(contacts.length === 0){
            alert("❌ No emergency contact added!");
            return;
        }

        contacts.forEach(c=>{

            let message =
` SAFEHER SOS ALERT !!
User said: ${voiceText}
Location: ${locationLink}`;

            let whatsappURL =
`https://wa.me/${c.phone}?text=${encodeURIComponent(message)}`;

            window.open(whatsappURL, "_blank");
        });

    }, ()=>{
        alert("❌ Location permission denied");
    });
}
