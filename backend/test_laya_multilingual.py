
import thx01

agent = thx01.load("LatentAILabs/laya-indic")

schema = {
    "domain": {
        "type": "choice",
        "instructions": (
            "Classify this civic complaint into the most "
            "appropriate primary domain. The complaint may "
            "be written in an Indian language."
        ),
        "criteria": {
            "Core Infrastructure & Public Works":
                "Water supply, pipelines, roads, streetlights and public infrastructure.",
            "Emergency, Safety & Accountability":
                "Immediate public safety risks, hazards and civic accountability.",
            "Sanitation, Environment & Parks":
                "Waste management, sewage, drainage, pollution and parks.",
            "Social Infrastructure & Public Health":
                "Public health, hospitals and community facilities.",
            "Transportation & Traffic":
                "Traffic management, public transport and road congestion.",
            "Urban Planning & Real Estate":
                "Land use, building violations, zoning and encroachment."
        }
    }
}

complaints = {
    "Kannada": "ನಮ್ಮ ರಸ್ತೆಯಲ್ಲಿ ಕಳೆದ ಮೂರು ದಿನಗಳಿಂದ ಕುಡಿಯುವ ನೀರಿನ ಪೈಪ್ ಒಡೆದು ನೀರು ರಸ್ತೆಯಲ್ಲಿ ಹರಿಯುತ್ತಿದೆ.",
    "Hindi": "हमारे इलाके में पिछले तीन दिनों से पानी की पाइपलाइन टूट गई है और सड़क पर पानी बह रहा है।"
}

for language, complaint in complaints.items():
    print(f"\n{'=' * 50}")
    print(f"LANGUAGE: {language}")
    print(f"COMPLAINT: {complaint}")

    try:
        result = agent.system_one(complaint, schema)
        answer = result["answers"]["domain"]

        print("PREDICTED DOMAIN:", answer["choice"])
        print("CONFIDENCE:", answer.get("confidence"))
        print("PROBABILITIES:", answer.get("probabilities"))

    except Exception as e:
        print("ERROR:", repr(e))
