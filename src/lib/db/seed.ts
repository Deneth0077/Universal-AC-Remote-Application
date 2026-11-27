import { ACBrand } from "./models/ACBrand";
import { ACModel } from "./models/ACModel";
import { RemoteConfiguration } from "./models/RemoteConfiguration";
import type { ACModelFeatures } from "@/types/ac";

interface SeedModelSpec {
  modelName: string;
  modelNumber: string;
  protocol: string;
  verified: boolean;
  features: ACModelFeatures;
}

interface SeedBrandSpec {
  name: string;
  slug: string;
  logo: string;
  description: string;
  supportedProtocols: string[];
  verificationNote: string;
  models: SeedModelSpec[];
}

const BRAND_DATA: SeedBrandSpec[] = [
  {
    name: "Samsung",
    slug: "samsung",
    logo: "SAM",
    description:
      "WindFree and Digital Inverter split air conditioners with SmartThings Wi-Fi and Samsung IR protocol support.",
    supportedProtocols: ["SAMSUNG_AC_IR", "SMARTTHINGS_CLOUD", "SENSIBO_BRIDGE"],
    verificationNote:
      "SmartThings REST API requires a Personal Access Token and paired device ID. IR requires native Android IR bridge.",
    models: [
      {
        modelName: "WindFree Comfort 1.5 Ton",
        modelNumber: "AR18BYFAMWK",
        protocol: "SMARTTHINGS_CLOUD",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
      {
        modelName: "Digital Inverter AR9500T",
        modelNumber: "AR12TXHQASINEU",
        protocol: "SAMSUNG_AC_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "LG",
    slug: "lg",
    logo: "LG",
    description:
      "LG Dual Inverter and ArtCool units supporting LG IR protocol and external Wi-Fi bridges.",
    supportedProtocols: ["LG_AC_IR", "SENSIBO_BRIDGE", "WIFI_WEBHOOK"],
    verificationNote:
      "LG ThinQ direct cloud requires partner OAuth credentials. Use Sensibo, Home Assistant webhook, or native Android IR bridge.",
    models: [
      {
        modelName: "Dual Inverter Split",
        modelNumber: "S3-M12JA2FA",
        protocol: "LG_AC_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
      {
        modelName: "ArtCool Mirror Inverter",
        modelNumber: "AC12BQ.NSJ",
        protocol: "WIFI_WEBHOOK",
        verified: false,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 18,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Panasonic",
    slug: "panasonic",
    logo: "PAN",
    description:
      "Panasonic nanoe-X and Inverter series with Panasonic AC IR and local bridge support.",
    supportedProtocols: ["PANASONIC_AC_IR", "SENSIBO_BRIDGE", "WIFI_WEBHOOK"],
    verificationNote:
      "Protocol frame definitions are community-verified for standard Panasonic IR remotes; Wi-Fi requires a local bridge.",
    models: [
      {
        modelName: "Aero Series Inverter",
        modelNumber: "CS-XU18ZKYF",
        protocol: "PANASONIC_AC_IR",
        verified: true,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Daikin",
    slug: "daikin",
    logo: "DAI",
    description:
      "Daikin Split and VRV/Inverter systems with Daikin IR and local HTTP/Sensibo bridge support.",
    supportedProtocols: ["DAIKIN_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Daikin local Wi-Fi adapters vary by region; configure your local bridge webhook URL or Sensibo pod ID.",
    models: [
      {
        modelName: "FTKF Inverter Split",
        modelNumber: "FTKF50TV16U",
        protocol: "DAIKIN_IR",
        verified: true,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 18,
          maxTempC: 32,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
      {
        modelName: "Perfera Heat Pump",
        modelNumber: "FTXM35R",
        protocol: "WIFI_WEBHOOK",
        verified: false,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Mitsubishi Electric",
    slug: "mitsubishi-electric",
    logo: "MIT",
    description:
      "Mitsubishi Heavy & Electric MSZ/MSY series with 38kHz IR and Wi-Fi bridge support.",
    supportedProtocols: ["MITSUBISHI_IR", "SENSIBO_BRIDGE", "WIFI_WEBHOOK"],
    verificationNote:
      "MELCloud requires proprietary session auth; use local Home Assistant/ESPHome webhook or IR bridge.",
    models: [
      {
        modelName: "MSZ-AP Inverter",
        modelNumber: "MSZ-AP35VG",
        protocol: "MITSUBISHI_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 31,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Gree",
    slug: "gree",
    logo: "GRE",
    description:
      "Gree Fairy, Bora, and Amber series using Gree IR and local Wi-Fi bridge protocols.",
    supportedProtocols: ["GREE_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Gree IR is widely compatible via Android IR bridge. Wi-Fi control requires a configured local bridge endpoint.",
    models: [
      {
        modelName: "Fairy Inverter",
        modelNumber: "GWH12ACC",
        protocol: "GREE_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Haier",
    slug: "haier",
    logo: "HAI",
    description: "Haier Dawn, Flexis, and Kinouchi series air conditioners.",
    supportedProtocols: ["HAIER_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "IR protocol supported via Android IR bridge; Wi-Fi requires local webhook or Sensibo integration.",
    models: [
      {
        modelName: "Kinouchi Pro Inverter",
        modelNumber: "HSU18K-PYFR4BN",
        protocol: "HAIER_IR",
        verified: true,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Hisense",
    slug: "hisense",
    logo: "HIS",
    description: "Hisense Energy Pro and Apple Pie series split ACs.",
    supportedProtocols: ["HISENSE_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Verified for standard Hisense 38kHz IR codeset; Wi-Fi requires a configured bridge.",
    models: [
      {
        modelName: "Energy Pro X",
        modelNumber: "AS-12TW4RYRKA00",
        protocol: "HISENSE_IR",
        verified: false,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Midea",
    slug: "midea",
    logo: "MID",
    description:
      "Midea Breezeless and Xtreme Save units with Midea IR and local bridge support.",
    supportedProtocols: ["MIDEA_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Midea IR codeset also covers many OEM rebrands. Wi-Fi requires local bridge or Sensibo.",
    models: [
      {
        modelName: "Breezeless+ Split",
        modelNumber: "MSFAAU-12HRFN8",
        protocol: "MIDEA_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 17,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Carrier",
    slug: "carrier",
    logo: "CAR",
    description: "Carrier Ester, Durakool, and Infinity residential split ACs.",
    supportedProtocols: ["CARRIER_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Uses Carrier/Midea-compatible IR frame timing on supported Android IR devices.",
    models: [
      {
        modelName: "Ester Cx Inverter",
        modelNumber: "CAI18ES5R33F0",
        protocol: "CARRIER_IR",
        verified: true,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 17,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Toshiba",
    slug: "toshiba",
    logo: "TOS",
    description: "Toshiba Seiya, Shorai Edge, and Daiseikai inverter units.",
    supportedProtocols: ["TOSHIBA_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Toshiba IR protocol verified for Seiya/Shorai models via Android IR bridge.",
    models: [
      {
        modelName: "Shorai Edge",
        modelNumber: "RAS-B13J2KVSG",
        protocol: "TOSHIBA_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 17,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Hitachi",
    slug: "hitachi",
    logo: "HIT",
    description: "Hitachi Yoshi, Kashikoi, and FrostWash inverter air conditioners.",
    supportedProtocols: ["HITACHI_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Hitachi IR protocol supported via native Android IR bridge; Wi-Fi via external bridge.",
    models: [
      {
        modelName: "Kashikoi 5400X",
        modelNumber: "RAS.X18CKM",
        protocol: "HITACHI_IR",
        verified: false,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 32,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Sharp",
    slug: "sharp",
    logo: "SHA",
    description: "Sharp Plasmacluster J-Tech Inverter split air conditioners.",
    supportedProtocols: ["SHARP_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Sharp IR codeset supported via Android IR bridge; Wi-Fi requires external bridge.",
    models: [
      {
        modelName: "Plasmacluster J-Tech",
        modelNumber: "AH-XP18YMW",
        protocol: "SHARP_IR",
        verified: false,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: false,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Fujitsu",
    slug: "fujitsu",
    logo: "FUJ",
    description: "Fujitsu General Nocria and Airstage wall-mounted inverter systems.",
    supportedProtocols: ["FUJITSU_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Fujitsu IR protocol requires native Android IR bridge; Wi-Fi via Sensibo or local webhook.",
    models: [
      {
        modelName: "Airstage KM Series",
        modelNumber: "ASYG12KMCC",
        protocol: "FUJITSU_IR",
        verified: true,
        features: {
          modes: ["cool", "heat", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high"],
          minTempC: 18,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
  {
    name: "Singer",
    slug: "singer",
    logo: "SIN",
    description:
      "Singer Green Inverter and Geo Inverter residential split air conditioners.",
    supportedProtocols: ["SINGER_IR", "WIFI_WEBHOOK", "SENSIBO_BRIDGE"],
    verificationNote:
      "Singer residential split ACs commonly use Midea/Gree-compatible 38kHz IR frames; Wi-Fi requires Sensibo or a local HTTP bridge.",
    models: [
      {
        modelName: "Green Inverter 12000 BTU",
        modelNumber: "SAS12GWI",
        protocol: "SINGER_IR",
        verified: false,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 16,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
      {
        modelName: "Geo Inverter 18000 BTU",
        modelNumber: "SAS18GEO",
        protocol: "WIFI_WEBHOOK",
        verified: false,
        features: {
          modes: ["cool", "dry", "fan", "auto"],
          fanSpeeds: ["auto", "low", "medium", "high", "turbo"],
          minTempC: 17,
          maxTempC: 30,
          swing: true,
          sleep: true,
          turbo: true,
          timer: true,
        },
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeeded(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    const existingCount = await ACBrand.countDocuments();
    if (existingCount >= BRAND_DATA.length) {
      return;
    }

    for (const brandSpec of BRAND_DATA) {
      let brand = await ACBrand.findOne({ slug: brandSpec.slug });
      if (!brand) {
        brand = await ACBrand.create({
          name: brandSpec.name,
          slug: brandSpec.slug,
          logo: brandSpec.logo,
          description: brandSpec.description,
          supportedProtocols: brandSpec.supportedProtocols,
          supportedModels: [],
          verificationNote: brandSpec.verificationNote,
        });
      }

      const modelIds = [];
      for (const modelSpec of brandSpec.models) {
        let model = await ACModel.findOne({
          brandId: brand._id,
          modelNumber: modelSpec.modelNumber,
        });

        if (!model) {
          model = await ACModel.create({
            brandId: brand._id,
            modelName: modelSpec.modelName,
            modelNumber: modelSpec.modelNumber,
            protocol: modelSpec.protocol,
            supportedFeatures: modelSpec.features,
            verified: modelSpec.verified,
          });
        }
        modelIds.push(model._id);

        const existingConfig = await RemoteConfiguration.findOne({
          modelId: model._id,
        });
        if (!existingConfig) {
          await RemoteConfiguration.create({
            modelId: model._id,
            protocol: modelSpec.protocol,
            commandDefinitions: {
              irCarrierFrequencyHz: 38000,
              protocolFamily: modelSpec.protocol,
              supportsStateFrame: true,
              wifiCapabilityMap: {
                power: "switch",
                temperature: "airConditionerMode / thermostatCoolingSetpoint",
                mode: "airConditionerMode",
                fanSpeed: "airConditionerFanMode",
              },
            },
            supportedFeatures: modelSpec.features,
            verificationStatus: modelSpec.verified
              ? "verified"
              : "community_reported",
          });
        }
      }

      brand.supportedModels = modelIds;
      await brand.save();
    }
  })().finally(() => {
    seedPromise = null;
  });

  return seedPromise;
}

