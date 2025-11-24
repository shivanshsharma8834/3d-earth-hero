uniform sampler2D uDayTexture;
uniform sampler2D uNightTexture;
uniform sampler2D uSpecularCloudsTexture;
uniform vec3 uSunDirection;
uniform vec3 uAtmosphereDayColor;
uniform vec3 uAtmosphereNightColor;
uniform float uOpacity;

varying vec2 vUv;
varying vec3 vNormal;
varying vec3 vPosition;

void main() {
        vec3 viewDirection = normalize(vPosition - cameraPosition);
        vec3 normal = normalize(vNormal);
        vec3 color = vec3(0.0);

        float sunOrientation = dot(uSunDirection, normal);

        float atmosphereDayMix = smoothstep(-0.5, 1.0, sunOrientation);
        vec3 atmosphereColors = mix(uAtmosphereNightColor, uAtmosphereDayColor, atmosphereDayMix);
        color = mix(color, atmosphereColors, atmosphereDayMix);
        color += atmosphereColors;

        float edgeAlpha = dot(viewDirection, normal);
        edgeAlpha = smoothstep(0.0, 1.3, edgeAlpha);

        float dayAlpha = smoothstep(-0.5, 0.0, sunOrientation);
 
        float alpha = edgeAlpha * dayAlpha; 

        
        gl_FragColor = vec4(color, alpha);
        gl_FragColor.a *= uOpacity;
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
}