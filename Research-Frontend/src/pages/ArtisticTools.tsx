import CinematicPageLayout from "@/components/layout/CinematicPageLayout";
import floor from "../../assets/Floor.jpeg";
import wall from "../../assets/wall.jpeg";
import draw from "../../assets/draw.jpeg";
import one2one from "../../assets/one2one.jpeg";
import place from "../../assets/place.jpeg";
import women2 from "../../assets/women2.jpeg";
import policy from "../../assets/policy.jpeg";
const ArtisticTools = () => {
  return (
    <CinematicPageLayout title="Artistic Tools" heroImage={floor}>
      <h2 className="text-2xl text-white font-bold mt-8 mb-4">River Journey</h2>

      <p>
        Place a long sheet of paper on the floor or wall. At the beginning, mark the stages: Start (beginning of the community filmmaking journey), Middle (activities and progress), End (completion of the current research), and Future (aspirations, especially related to influencing policies and policymakers). Invite participants to reflect on their journey as community filmmaking researchers or community members. Guide them to envision this journey as a flowing river—beginning at the source (their first day/event joining the initiative), moving through the middle (halfway through the project/now), reaching today (completion or journey of the research), and flowing into the future (what they hope will happen next, particularly regarding engagement with policymakers, stakeholders, and policy influence).
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={wall} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Artistic Reflection</h2>

      <p>
        Review the research outcomes and progress markers with participants. Invite them to reflect on their experiences in the participatory community filmmaking research project—either individually or in groups. Participants may choose any art form to express their reflections: poem, drawing, song, image, frozen image, drama, or movement. Encourage freedom in using any artistic modality they feel comfortable with. Please ask a few reflections on what they want to present and show.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
    <img src={draw} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Wellbeing Thermometer</h2>

      <p>
        Draw a thermometer on a flipchart, with 1 (Very Little) at the bottom and 5 (Very Much) at the top. Use this as a reflection and visualization tool for community filmmaking researchers to assess their:
      </p>

      <ul className="list-disc pl-6 space-y-2">
        <li>Knowledge of filmmaking</li>
        <li>Understanding climate change</li>
        <li>Skills in community filmmaking</li>
        <li>
          Practical application of community filmmaking techniques to document climate change stories
        </li>
      </ul>

      <p>
        This exercise can be adapted to focus on three main areas—knowledge, skills, and practice—and further broken into sub-questions. This can also be used for a Likert Scale survey. If participants feel comfortable, they can do this individually or as a group. A “Living Thermometer” variation can also be used: place tape markings (numbered 1–5) one foot apart on the floor and invite participants to stand at the number that best represents their response. For example, if a participant rates their knowledge of participatory filmmaking as 2 before training and 5 after, they will stand at “2” for before and “5” for after. This can be increased over time.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={women2} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Case Study and One-to-One Interview</h2>

      <p>
        Collect in-depth personal stories from research and community participants through individual interviews to capture unique perspectives and lived experiences. These case studies highlight the human side of community filmmaking and its impact on lives, livelihoods, and policy impact efforts. They provide qualitative evidence to complement broader research findings. Present specific stories and real-world examples that illustrate key research achievements and challenges. These examples serve as practical evidence to support recommendations and policy advocacy. They also make the research more relatable and persuasive to diverse audiences.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">  
          <img src={one2one} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Short Likert Scale</h2>

      <p>
        Provide a short questionnaire with response options such as Very Little, Little, Much, and Very Much to assess participants’ self-perceived knowledge, skills, and practice in filmmaking and climate resilience knowledge and practice. This will help to assess specifically documenting community stories about climate impacts on lives, livelihoods, and culture. This can be administered to allow them to reflect on changes over time.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={place} alt="" />
      </div>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">
        Policy Mapping, Analysis, Policy Alignment, and Examples
      </h2>

      <p>
        Identify and document relevant policies, regulations, scientific data and institutions connected to climate issues. Map relationships between stakeholders, decision-making processes, scientific data, and areas where advocacy can have the most impact. Provide concrete examples where these practices support, enhance, or help to find the gaps in current policy directions. Analyze gaps and opportunities for influencing policy change using outputs of community filming.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={policy}  alt="" />
      </div>
    </CinematicPageLayout>
  );
};

export default ArtisticTools;
