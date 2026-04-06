import CinematicPageLayout from "@/components/layout/CinematicPageLayout";
import group2 from "../../assets/Group2.jpeg";
import group from "../../assets/Group.jpeg";
import group3 from "../../assets/Group 3.jpeg";
import research from "../../assets/Research.jpeg";
import action from "../../assets/Action.jpeg";  

const ActionResearch = () => {
  return (
    <CinematicPageLayout title="Action Research" heroImage={action}>
      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Action Research Aim</h2>

      <p>
        This action research aims to enhance the agency of people whose lives, livelihoods, and cultures are compromised and threatened by climate change, through film-based storytelling that promotes dialogue for positive transformation.
      </p>

      <ul className="list-disc pl-6 space-y-4">
        <li>
          Agency is understood as the sense of power people have both individually and collectively to make choices, take action, and enhance their own lives and circumstances.
        </li>
        <li>
          Dialogue is understood as the open, respectful, and critical communication between people, aimed at fostering mutual learning and enhanced understanding.
        </li>
        <li>
          Positive Transformation is understood as increased resilience and enhanced socio-economic-political environment.
        </li>
      </ul>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">Key Questions</h2>

      <ul className="list-disc pl-6 space-y-4">
        <li>
          Can this action research effectively catalyse participatory ethnographic film-based storytelling focused on lived experiences, with women in communities whose lives, livelihoods, and cultures are compromised and threatened by climate change?
        </li>
        <li>
          Can this action research effectively catalyse a Freirian critical consciousness methodology utilising film-based storytelling, to advance critical awareness and shared understanding of climate change impacts and mitigation actions within local, and between geographically distanced, women and their communities?
        </li>
        <li>
          Can this action research connect human lived experiences to climate change-related scientific data in Nepal?
        </li>
        <li>
          Can this action research catalyse informed responses at the policy level and impact the socio-political environment in Nepal by engaging local, national, and regional decision-makers in dialogue with vulnerable communities, fostering mutual learning and enhanced understanding?
        </li>
        <li>
          Can this action research demonstrate an effective methodology to enhance the agency of people whose lives, livelihoods, and cultures are compromised and threatened by climate change, and build partnerships that lead to expansion across the wider Hindu Kush Himalaya?
        </li>
        <li>
          To catalyse informed responses at policy-level and transform the socio-political environment in Nepal by engaging local, national and regional decision-makers through a video ethnography peer learning methodology involving women and girls, that connects human lived-experiences to climate change-related scientific data, thus enhancing the resilience of threatened communities in Nepal, and potentially the wider Hindu Kush Himalaya, to withstand the existing and emerging challenges posed by climate change on their lives, livelihoods and cultures.
        </li>
      </ul>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">The Importance of this Action Research</h2>

      <p>
        A comprehensive recent study ‘The Hindu Kush Himalaya Assessment’ (Wester et al, 2019) synthesises the most recent scientific data from across the Hindu Kush Himalaya (HKH) region, known as the world’s ‘Third Pole’ for its vast store of ice and home to Mount Everest and K2, finds that even the most ambitious Paris Agreement goal of limiting global warming to 1.5 degrees by the end of the century would lead to a 2.1 spike in temperatures and the melting of one-third of the region’s glaciers, a critical water source to some 250 million mountain dwellers and the 1.65 billion others living in the river valleys below. If global climate efforts fail, the study warns that current emissions would lead to five degrees in warming and a loss of two-thirds of the region’s glaciers by 2100. Climate change is already causing rapid-onset and slow-onset events in the Hindu Kush Himalaya.
      </p>

      <p>
        Changing weather patterns and erratic irrigation are impacting on food security. Melting glaciers are forming unstable lakes which, together with peak and trough rainfall, are threatening the safety of people both with flash-floods and droughts. Rising temperatures are increasing forest fires are promoting deforestation. A community’s resilience is influenced by multiple factors including geophysical, meteorological, political, social, cultural, health-related, technological and economic.
      </p>

      <h2 className="text-2xl text-white font-bold mt-8 mb-4">
        Developing The Film-Based Storytelling Methodology
      </h2>

      <p>
        Under the guidance of my supervisors, I began by researching and reading around the specific topic of participatory filmmaking, the critical consciousness methodology of Paulo Freire, ethnographic filmmaking, along with interpretive ethnography, participatory community development, and innovative methods in climate adaptation engagement research.
      </p>

      <p>
        I especially found value in two sources to which I was directed by my supervisors: 1. Real World Research: A Resource for Social Scientists and Practitioner-researchers (Robson, 2022); 2. Interpretive risk ethnography as a means of understanding risk problems: encounters with the ordinary-extraordinary and what comes after? (Henwood, 2022). Informed by practitioner-researcher principles, and the critical consciousness theory, I began evolving my own film-based storytelling approach, with discussion and input from my Director of Studies.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
          <img src={research} alt="" />
        </div>
        <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
          <img src={group2} alt="" />
        </div>
        <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
          <img src={group3} alt="" />
        </div>
        <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
          <img src={group} alt="" />
        </div>
      </div>
    </CinematicPageLayout>
  );
};

export default ActionResearch;
