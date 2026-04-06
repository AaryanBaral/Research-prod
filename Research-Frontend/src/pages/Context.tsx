import CinematicPageLayout from "@/components/layout/CinematicPageLayout";
import image from "../../assets/Mustang.jpeg";
import image2 from "../../assets/Mustang2.jpeg";

const Context = () => {
  return (
    <CinematicPageLayout title="Context" heroImage={image}>
      <p>
        A comprehensive study ‘The Hindu Kush Himalaya Assessment’ (Wester et al, 2019) synthesises scientific data from across the Hindu Kush Himalaya (HKH) region, known as the world’s ‘Third Pole’ for its vast store of ice and home to Mount Everest and K2, finds that even the most ambitious Paris Agreement goal of limiting global warming to 1.5 degrees by the end of the century would lead to a 2.1 spike in temperatures and the melting of one-third of the region’s glaciers, a critical water source to some 250 million mountain dwellers and the 1.65 billion others living in the river valleys below. If global climate efforts fail, the study warns that current emissions would lead to five degrees of warming and a loss of two-thirds of the region’s glaciers by 2100. Climate change is already causing rapid-onset and slow-onset events in the Hindu Kush Himalaya.
      </p>

      <p>
        Changing weather patterns and erratic irrigation are impacting food security. Melting glaciers are forming unstable lakes, which, together with peak and trough rainfall, are threatening the safety of people with both flash floods and droughts. Rising temperatures are increasing forest fires are promoting deforestation. A community’s resilience is influenced by multiple factors, including geophysical, meteorological, political, social, cultural, health-related, technological, and economic.
      </p>

      <p>
        Climate change can be an abstract concept to those who are not yet impacted. ‘Science has to be communicated in a manner that links policy and action and must be informed by the lived realities of communities’ (Vasily, 2021).
      </p>

      <p>
        This action research seeks to connect human lived experiences to climate change-related scientific data, and then engage vulnerable communities and policymakers in dialogue, catalysing informed responses at the policy level.
      </p>

      <div className="w-full aspect-video bg-gray-800 rounded-md overflow-hidden flex items-center justify-center border border-gray-700">
        <img src={image2} alt="" />
      </div>
    </CinematicPageLayout>
  );
};

export default Context;
