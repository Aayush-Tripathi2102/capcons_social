import { Label } from "@/components/ui/label";
import SettingHeader from "../../_components/SettingHeader";
import { Radio, RadioGroup } from "@/components/ui/radio-group";

const language = [
  {
    value: "en",
    label: "English",
  },
  {
    value: "hi",
    label: "Hindi",
  },
  {
    value: "mr",
    label: "Marathi",
  },
  {
    value: "ar",
    label: "Arabic",
  },
  { value: "fr", label: "French" },
  { value: "es", label: "Spanish" },
  { value: "de", label: "German" },
  { value: "ja", label: "Japanese" },
  { value: "zh", label: "Chinese" },
];

function CircleSettingLanguagePage() {
  return (
    <>
      <SettingHeader
        items={[
          { label: "Settings", href: "/social/circle/settings" },
          { label: "Language" },
        ]}
      />
      <div className="flex-1 md:max-w-150! w-full min-w-0 pb-20 p-4">
        <p className="text-sm text-muted-foreground">
          Choose the language your Circle uses. It will be saved for reference
          and won’t affect app settings.
        </p>
        <div className="mt-4">
          <span className="text-sm font-medium">Choose preferred language</span>
          <div className="flex flex-col gap-2 mt-4">
            <RadioGroup
              defaultValue={language[0].value}
              className="flex flex-col gap-4"
            >
              {language.map((language, index) => (
                <div key={index} className="flex items-start gap-2">
                  <Radio
                    id={language.value}
                    value={language.value}
                    className="cursor-pointer"
                  />
                  <Label htmlFor={language.value} className="cursor-pointer">
                    {language.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>
        </div>
      </div>
    </>
  );
}

export default CircleSettingLanguagePage;
