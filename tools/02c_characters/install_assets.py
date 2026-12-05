"""Install MakeHuman asset-pack zips into MPFB's user data dir (headless equivalent of
the "Install asset pack" button).  Usage:
  Blender -b --python install_assets.py -- pack1.zip pack2.zip ...
"""
import sys, bpy
argv = sys.argv[sys.argv.index("--") + 1:]
bpy.ops.preferences.addon_enable(module="bl_ext.blender_org.mpfb")
from bl_ext.blender_org.mpfb.services.assetservice import AssetService
from bl_ext.blender_org.mpfb.services.locationservice import LocationService
target = LocationService.get_user_data()
print("MPFB user data:", target)
for z in argv:
    err = AssetService.check_asset_pack_zip(z)
    print(z, "check:", err)
    if err is not None and not err.startswith("INVALID"):
        err = AssetService.fix_and_extract_asset_pack_zip(z, target)
    else:
        import zipfile
        with zipfile.ZipFile(z) as zf:
            zf.extractall(target)
        err = None
    print("  ->", "OK" if err is None else err)
AssetService.update_all_asset_lists()
AssetService.rescan_pack_metadata()
print("packs:", AssetService.get_pack_names())
