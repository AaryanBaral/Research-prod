import CinematicPageLayout from "@/components/layout/CinematicPageLayout";
import image from "../../assets/Group 3.jpeg";
import image2 from "../../assets/Women.jpeg";
import planing from "../../assets/Planning.jpeg";

const ParticipatoryStorytelling = () => {
  return (
    <CinematicPageLayout title="Participatory Storytelling" heroImage={image}>
      <h2 className="text-2xl text-white font-bold mt-8 mb-4">
        Introduction: Film-Based Storytelling Methodology
      </h2>

      <p>
        Ethnography is a qualitative research method that involves hands-on, on-the-ground learning, emphasising personal experience. ‘Video ethnography’ refers to the recording of subjects’ activities in their natural settings to experience, interpret, and represent culture and society (Schaeffer, 1995).
      </p>

      <p>
        This PhD practice research seeks to facilitate women in vulnerable communities in Nepal to use participatory film ethnography to self-document and critically reflect on their climate change-related challenges and mitigation actions. The underlying theory draws on Paulo Freire's critical consciousness model. Through sharing real-life experiences of challenges and mitigation actions, vulnerable communities can learn from each other, mutually enhancing community resilience to climate change, and affecting policy through engagement with policymakers. A focus on women is intended to enhance their status within their communities and ensure that dialogue and mitigation actions are developed through a women’s lens.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={image2} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">
        Participatory Film-Based Storytelling Process
      </h2>

      <p>
        I have organised the overall process into six interlinked elements: (1) Scoping visit and participant engagement, (2) orientation and capacity-building workshops, (3) community-based filming, (4) critical reflection and cross-community sharing, (5) alignment with scientific data, and (6) policy dialogue.
      </p>

      <p>
        Onto this, I have mapped critical areas for formative evaluation using participatory art-based methods, at the key elements of: community identification, community filmmaking training, community filmmaking, critical reflection and cross-community exchange, and dialogue with policymakers.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={planing} alt="" />
      </div>
    </CinematicPageLayout>
  );
};

export default ParticipatoryStorytelling;
