package io.github.pharohramses.metacode.quest

import android.content.Intent
import android.widget.Button
import com.meta.spatial.core.Color4
import com.meta.spatial.core.Entity
import com.meta.spatial.core.Pose
import com.meta.spatial.core.Vector3
import com.meta.spatial.runtime.ReferenceSpace
import com.meta.spatial.toolkit.AppSystemActivity
import com.meta.spatial.toolkit.DpDisplayOptions
import com.meta.spatial.toolkit.IntentPanelRegistration
import com.meta.spatial.toolkit.QuadShapeOptions
import com.meta.spatial.toolkit.Transform
import com.meta.spatial.toolkit.UIPanelSettings
import com.meta.spatial.toolkit.ViewPanelRegistration
import com.meta.spatial.toolkit.createPanelEntity
import com.meta.spatial.vr.VRFeature

private const val WORKSPACE = 1
private const val MODE_SWITCH = 2

class ImmersiveActivity : AppSystemActivity() {
  private var passthrough = true
  private val switchLabel get() = if (passthrough) "Enter VR" else "Use passthrough"

  override fun registerFeatures() = listOf(VRFeature(this))

  override fun registerPanels() = listOf(
    IntentPanelRegistration(
      WORKSPACE,
      intentCreator = { Intent().setClassName(packageName, "$packageName.MainActivity") },
      settingsCreator = {
        UIPanelSettings(
          shape = QuadShapeOptions(1.32f, 0.99f),
          display = DpDisplayOptions(960f, 720f)
        )
      },
    ),
    ViewPanelRegistration(
      MODE_SWITCH,
      dynamicViewCreator = { _, context ->
        Button(context).apply {
          text = switchLabel
          setOnClickListener {
            passthrough = !passthrough
            applyMode()
            text = switchLabel
          }
        }
      },
      settingsCreator = {
        UIPanelSettings(
          shape = QuadShapeOptions(0.30f, 0.09f),
          display = DpDisplayOptions(200f, 60f)
        )
      },
    ),
  )

  override fun onSceneReady() {
    super.onSceneReady()
    scene.setReferenceSpace(ReferenceSpace.LOCAL)
    applyMode()
    Entity.createPanelEntity(WORKSPACE, Transform(Pose(Vector3(0f, 0f, 1.4f))))
    Entity.createPanelEntity(MODE_SWITCH, Transform(Pose(Vector3(0f, -0.56f, 1.4f))))
  }

  private fun applyMode() {
    scene.setBackfillColor(
      if (passthrough) Color4(0f, 0f, 0f, 0f) else Color4(0.01f, 0.02f, 0.04f, 1f)
    )
    scene.enablePassthrough(passthrough)
  }
}
